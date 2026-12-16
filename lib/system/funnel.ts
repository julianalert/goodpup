// Server-only: the conversion funnel, stage by stage, for the CRO agent
// (`sys.mjs funnel`). One row of `submissions` is one quiz opened; this file says
// how far each one went, per quiz, per source and per landing page, and where
// people are lost.
//
// Tests are left out, or they would read as real visitors: the rule is in
// lib/system/tests.ts (utm_source=test, the owner's and test inboxes, made-up
// addresses, plans "paid" $0 with a promo code, and untagged opens right next to one).
import { createServerClient } from '../supabase'
import { QUIZZES, QUIZ_IDS, quizIdOf, type QuizId } from '../quizzes'
import { fetchSessions, sourceLabel } from './metrics'
import { findTests, freeSessionIds, loadTestEmails } from './tests'

const DAY_MS = 86_400_000

interface Row {
  session_id: string
  status: 'partial' | 'completed' | 'paid'
  current_step: number
  email: string | null
  dog_breed: string | null
  dog_age: string | null
  problems: string[] | null
  stripe_session_id: string | null
  recovery_emails_sent: number | null
  utm_source: string | null
  utm_medium: string | null
  referrer: string | null
  landing_page: string | null
  quiz: string | null
  created_at: string
  updated_at: string
}

const COLUMNS =
  'session_id, status, current_step, email, dog_breed, dog_age, problems, stripe_session_id, recovery_emails_sent, ' +
  'utm_source, utm_medium, referrer, landing_page, quiz, created_at, updated_at'

async function fetchRows(since: Date): Promise<Row[]> {
  const supabase = createServerClient()
  const rows: Row[] = []
  const PAGE = 1000
  for (let from = 0; from < 30_000; from += PAGE) {
    const { data, error } = await supabase
      .from('submissions')
      .select(COLUMNS)
      .gte('created_at', since.toISOString())
      .order('created_at', { ascending: false })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`Supabase: ${error.message}`)
    const page = (data ?? []) as unknown as Row[]
    rows.push(...page)
    if (page.length < PAGE) break
  }
  return rows
}

// ── How far a row went ─────────────────────────────────────────────────────

/** What it takes to say how far a row went */
export type StageRow = Pick<Row, 'status' | 'current_step' | 'email' | 'stripe_session_id' | 'quiz'>

const reachedStep = (row: StageRow, step: number) => row.current_step >= step || row.status !== 'partial'
const gaveEmail = (row: StageRow) => Boolean(row.email) || row.status !== 'partial'
const startedCheckout = (row: StageRow) => Boolean(row.stripe_session_id) || row.status === 'paid'
const paid = (row: StageRow) => row.status === 'paid'

interface Stage {
  label: string
  reached: (row: StageRow) => boolean
}

function stagesOf(quiz: QuizId): Stage[] {
  return [
    { label: 'Quiz opened', reached: () => true },
    ...QUIZZES[quiz].steps.map((label, i) => ({ label: `Step ${i + 1}: ${label}`, reached: (row: StageRow) => reachedStep(row, i + 1) })),
    { label: 'Email given', reached: gaveEmail },
    { label: 'Checkout started', reached: startedCheckout },
    { label: 'Paid', reached: paid },
  ]
}

/** The last stage a row reached, as a label */
export function stoppedAt(row: StageRow): string {
  const stages = stagesOf(quizIdOf(row))
  let last = stages[0].label
  for (const stage of stages) if (stage.reached(row)) last = stage.label
  return last
}

// ── Formatting ─────────────────────────────────────────────────────────────

/** "12 of 40 (30%)": the count always comes first */
function share(part: number, whole: number): string {
  if (whole === 0) return `${part} of 0`
  return `${part} of ${whole} (${Math.round((part / whole) * 100)}%)`
}

const rate = (part: number, whole: number) => (whole === 0 ? 'n/a' : `${Math.round((part / whole) * 100)}%`)

function coarse(rows: Row[]) {
  return {
    opens: rows.length,
    starts: rows.filter((r) => reachedStep(r, 1)).length,
    emails: rows.filter(gaveEmail).length,
    checkouts: rows.filter(startedCheckout).length,
    paid: rows.filter(paid).length,
  }
}

function groupTable(rows: Row[], pick: (row: Row) => string | null | undefined, limit: number): string[] {
  const groups = new Map<string, Row[]>()
  for (const row of rows) {
    const key = pick(row)?.trim()
    if (!key) continue
    groups.set(key, [...(groups.get(key) ?? []), row])
  }
  const sorted = Array.from(groups.entries()).sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
  if (sorted.length === 0) return ['(nothing recorded in the window)', '']
  const out = ['| | Opens | Starts | Emails | Checkouts | Paid |', '|---|---:|---:|---:|---:|---:|']
  for (const [label, group] of sorted.slice(0, limit)) {
    const c = coarse(group)
    out.push(`| ${label} | ${c.opens} | ${c.starts} | ${c.emails} | ${c.checkouts} | ${c.paid} |`)
  }
  if (sorted.length > limit) out.push(`| (${sorted.length - limit} more, smaller) | | | | | |`)
  out.push('')
  return out
}

/** How long a visitor stayed on the quiz: minutes, or a plain "came back" when the last answer is hours later */
function activeFor(openedAt: string, lastChange: string): string {
  const minutes = Math.max(0, Math.round((new Date(lastChange).getTime() - new Date(openedAt).getTime()) / 60_000))
  if (minutes <= 90) return `active for ${minutes} min`
  const hours = minutes / 60
  return `last answer ${hours < 48 ? `${Math.round(hours)} hours` : `${Math.round(hours / 24)} days`} after opening (came back)`
}

// ── The report ─────────────────────────────────────────────────────────────

export async function funnelMarkdown(days: number): Promise<string> {
  const now = new Date()
  const since = new Date(now.getTime() - days * DAY_MS)
  const before = new Date(now.getTime() - 2 * days * DAY_MS)

  const [allRows, stripe, testEmails] = await Promise.all([fetchRows(before), fetchSessions(before), loadTestEmails()])

  const testIds = findTests(allRows, { emails: testEmails, freeSessions: freeSessionIds(stripe.sessions) })
  const isTest = (row: Row) => testIds.has(row.session_id)
  const real = allRows.filter((r) => !isTest(r))
  const rows = real.filter((r) => new Date(r.created_at) >= since)
  const prev = real.filter((r) => new Date(r.created_at) < since)
  const testsInWindow = allRows.filter((r) => isTest(r) && new Date(r.created_at) >= since).length

  const out: string[] = []
  out.push(`# Conversion funnel, last ${days} days`)
  out.push('')
  out.push(
    `Quizzes opened from ${since.toISOString().slice(0, 16).replace('T', ' ')} to ${now.toISOString().slice(0, 16).replace('T', ' ')} UTC, ` +
      'followed to wherever each one went (a quiz opened in the window and paid later counts as paid). ' +
      `${rows.length} quizzes opened by visitors. Left out: ${testsInWindow} tests (utm_source=test, the owner's or a test inbox, a made-up address, paid $0 with a promo code, or no source within 10 minutes of one of those). ` +
      '`opens --tests` lists them.',
  )
  if (stripe.error) {
    out.push('')
    out.push(`**Stripe could not be read (${stripe.error}): $0 test orders could not be told apart and may be counted as paid below.**`)
  }
  out.push('')
  out.push(
    '**Not measured here:** visitors who never open a quiz (page views, clicks on the calls to action), views of the order page, ' +
      'the device, time spent on a step, and which answer was on screen when someone left. The funnel starts when a quiz opens.',
  )
  out.push('')
  if (rows.length < 30) {
    out.push(`**Small sample: ${rows.length} quizzes opened. Read the counts, not the percentages; nothing here is a trend.**`)
    out.push('')
  }

  // 1. The whole funnel, against the period before
  const c = coarse(rows)
  const p = coarse(prev)
  out.push(`## The whole funnel, against the ${days} days before`)
  out.push('')
  out.push(`| Stage | Last ${days} days | Kept from the stage before | ${days} days before | Kept from the stage before |`)
  out.push('|---|---:|---:|---:|---:|')
  const line = (label: string, a: number, aFrom: number | null, b: number, bFrom: number | null) =>
    `| ${label} | ${a} | ${aFrom === null ? '' : rate(a, aFrom)} | ${b} | ${bFrom === null ? '' : rate(b, bFrom)} |`
  out.push(line('Quiz opened', c.opens, null, p.opens, null))
  out.push(line('Started (step 1 submitted)', c.starts, c.opens, p.starts, p.opens))
  out.push(line('Email given', c.emails, c.starts, p.emails, p.starts))
  out.push(line('Checkout started', c.checkouts, c.emails, p.checkouts, p.emails))
  out.push(line('Paid', c.paid, c.checkouts, p.paid, p.checkouts))
  out.push('')
  out.push(`Paid out of quizzes opened: ${share(c.paid, c.opens)}; out of quizzes started: ${share(c.paid, c.starts)}.`)
  out.push('')

  // 2. Each quiz, stage by stage
  interface Leak {
    quiz: string
    from: string
    to: string
    lost: number
    of: number
  }
  const leaks: Leak[] = []
  out.push('## Each quiz, stage by stage')
  out.push('')
  for (const id of QUIZ_IDS) {
    const quizRows = rows.filter((r) => quizIdOf(r) === id)
    const info = QUIZZES[id]
    out.push(`### ${info.label} (${info.path}): ${quizRows.length} opened`)
    out.push('')
    if (quizRows.length === 0) {
      out.push('(none in the window)')
      out.push('')
      continue
    }
    out.push('| Stage | Reached | Of those who opened | Kept from the stage before | Lost before the next stage |')
    out.push('|---|---:|---:|---:|---:|')
    const stages = stagesOf(id)
    const counts = stages.map((stage) => quizRows.filter(stage.reached).length)
    stages.forEach((stage, i) => {
      const reached = counts[i]
      const next = counts[i + 1]
      const lost = next === undefined ? null : reached - next
      if (lost !== null && lost > 0) leaks.push({ quiz: info.short, from: stage.label, to: stages[i + 1].label, lost, of: reached })
      out.push(
        `| ${stage.label} | ${reached} | ${rate(reached, counts[0])} | ${i === 0 ? '' : rate(reached, counts[i - 1])} | ${lost === null ? '' : lost} |`,
      )
    })
    out.push('')
  }

  // 3. Where people are lost, biggest first
  out.push('## Where people are lost, biggest first')
  out.push('')
  if (leaks.length === 0) out.push('(nobody lost in the window)')
  leaks.sort((a, b) => b.lost - a.lost || a.of - b.of)
  for (const leak of leaks.slice(0, 8)) {
    out.push(`- ${leak.quiz}: ${leak.lost} of the ${leak.of} at "${leak.from}" never reached "${leak.to}".`)
  }
  out.push('')
  out.push('Ranked by people lost, not by rate: a step that loses 3 of 4 matters less today than one that loses 20 of 60.')
  out.push('')

  // 4. Who converts: sources and landing pages
  out.push('## By traffic source')
  out.push('')
  out.push(...groupTable(rows, sourceLabel, 12))
  out.push('## By landing page')
  out.push('')
  out.push(...groupTable(rows, (r) => r.landing_page, 15))
  out.push('## By dog age (once step 1 or the age step is submitted)')
  out.push('')
  out.push(...groupTable(rows, (r) => r.dog_age, 8))

  // 5. After the email
  const withEmail = rows.filter(gaveEmail)
  out.push('## After the email')
  out.push('')
  out.push(
    `${withEmail.length} people gave their email. ${share(withEmail.filter(startedCheckout).length, withEmail.length)} went on to Stripe's page; ` +
      `${share(withEmail.filter(paid).length, withEmail.length)} paid. ` +
      `${withEmail.filter((r) => startedCheckout(r) && !paid(r)).length} reached Stripe's page and did not pay; ` +
      `${withEmail.filter((r) => !startedCheckout(r)).length} saw the order page (or left before it) and never clicked through.`,
  )
  out.push('')
  out.push('Abandoned-cart emails (30 minutes, 24 hours, 72 hours, 120 hours after the email is given, until the person pays):')
  out.push('')
  out.push('| Emails received | People | Paid |')
  out.push('|---|---:|---:|')
  for (let n = 0; n <= 4; n++) {
    const group = withEmail.filter((r) => (r.recovery_emails_sent ?? 0) === n)
    out.push(`| ${n} | ${group.length} | ${group.filter(paid).length} |`)
  }
  out.push('')
  out.push('"Paid" on a line means the person paid at some point after receiving that many emails, not that the email caused it.')
  out.push('')

  // 6. The journeys themselves
  const stopped = rows.filter((r) => !paid(r) && reachedStep(r, 1)).slice(0, 25)
  out.push(`## The last ${stopped.length} journeys that started and did not pay`)
  out.push('')
  out.push('No name, no email. "Active for" is the time between opening the quiz and the last answer, shown only when no abandoned-cart email touched the row.')
  out.push('')
  for (const row of stopped) {
    const parts = [
      row.created_at.slice(0, 16).replace('T', ' '),
      QUIZZES[quizIdOf(row)].short,
      `stopped at "${stoppedAt(row)}"`,
      `source ${sourceLabel(row)}`,
      `landing ${row.landing_page ?? 'not recorded'}`,
    ]
    if (row.dog_breed || row.dog_age) parts.push(`${row.dog_breed ?? 'breed ?'}, ${row.dog_age ?? 'age ?'}`)
    if (row.problems?.length) parts.push(`problems: ${row.problems.join(', ')}`)
    if (!(row.recovery_emails_sent ?? 0)) parts.push(activeFor(row.created_at, row.updated_at))
    else parts.push(`${row.recovery_emails_sent} abandoned-cart email(s)`)
    out.push(`- ${parts.join(' · ')}`)
  }
  if (stopped.length === 0) out.push('(none in the window)')

  const bounced = rows.filter((r) => !reachedStep(r, 1)).length
  out.push('')
  out.push(`${share(bounced, rows.length)} opened a quiz and submitted nothing: they are not listed above.`)

  return out.join('\n')
}
