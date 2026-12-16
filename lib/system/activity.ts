// Server-only: what happened, row by row, for the agents (`sys.mjs opens` and
// `sys.mjs emails`). The other commands count; these two show the rows themselves,
// so an agent can explain a spike or a missing email without asking the owner.
// No name and no full email address ever leaves this file.
import { createServerClient } from '../supabase'
import { QUIZZES, quizIdOf } from '../quizzes'
import { RECOVERY_EMAIL_DELAYS_MINUTES } from '../recovery-emails'
import { stoppedAt } from './funnel'
import { fetchSessions, sourceLabel } from './metrics'
import { findTests, freeSessionIds, isReservedAddress, loadTestEmails } from './tests'

const DAY_MS = 86_400_000

function maskEmail(email: string | null | undefined): string {
  if (!email) return 'no email'
  const [name, domain] = email.split('@')
  return `${name.slice(0, 1)}***@${domain ?? '?'}`
}

const minute = (iso: string | Date) => new Date(iso).toISOString().slice(0, 16).replace('T', ' ')

// ── opens ──────────────────────────────────────────────────────────────────

interface OpenRow {
  session_id: string
  status: 'partial' | 'completed' | 'paid'
  current_step: number
  email: string | null
  stripe_session_id: string | null
  recovery_emails_sent: number | null
  recovery_suppressed: boolean | null
  /** Migration 012; absent before it */
  recovery_error?: string | null
  utm_source: string | null
  utm_medium: string | null
  referrer: string | null
  landing_page: string | null
  quiz: string | null
  created_at: string
  updated_at: string
}

export interface OpensOptions {
  /** A single UTC day, YYYY-MM-DD; wins over `days` */
  day?: string
  days: number
  only?: 'tests' | 'visitors'
}

const MAX_OPEN_ROWS = 500

function recoveryNote(row: OpenRow): string | null {
  if (row.recovery_error) return `abandoned-cart email not sent: ${row.recovery_error}`
  const sent = row.recovery_emails_sent ?? 0
  if (sent > 0) return `${sent} abandoned-cart email(s)`
  return null
}

export async function opensMarkdown(options: OpensOptions): Promise<string> {
  const now = new Date()
  const from = options.day ? new Date(`${options.day}T00:00:00Z`) : new Date(now.getTime() - options.days * DAY_MS)
  const to = options.day ? new Date(from.getTime() + DAY_MS) : now

  // Read a little wider than the window: a quiz opened at 00:03 may sit next to a test of 23:58
  const MARGIN_MS = 15 * 60 * 1000
  const supabase = createServerClient()
  // Every column: recovery_error only exists after migration 012, and naming a
  // missing column would fail the whole command.
  const { data, error } = await supabase
    .from('submissions')
    .select('*')
    .gte('created_at', new Date(from.getTime() - MARGIN_MS).toISOString())
    .lt('created_at', new Date(to.getTime() + MARGIN_MS).toISOString())
    .order('created_at', { ascending: true })
    .limit(MAX_OPEN_ROWS)
  if (error) throw new Error(`Supabase: ${error.message}`)
  const read = (data ?? []) as unknown as OpenRow[]

  const [testEmails, stripe] = await Promise.all([loadTestEmails(), fetchSessions(from)])
  const reasons = findTests(read, { emails: testEmails, freeSessions: freeSessionIds(stripe.sessions) })
  const rows = read.filter((row) => new Date(row.created_at) >= from && new Date(row.created_at) < to)
  const tests = rows.filter((row) => reasons.has(row.session_id))
  const shown = rows.filter((row) => {
    const isTest = reasons.has(row.session_id)
    return options.only === 'tests' ? isTest : options.only === 'visitors' ? !isTest : true
  })

  const window = options.day ? `on ${options.day} (UTC)` : `from ${minute(from)} to ${minute(to)} UTC`
  const out: string[] = []
  out.push(`# Quizzes opened ${window}`)
  out.push('')
  out.push(
    `${rows.length} quizzes opened: ${rows.length - tests.length} by visitors, ${tests.length} tests. ` +
      'One line per quiz, oldest first, times in UTC. A quiz is "opened" as soon as its first screen loads, before any answer.',
  )
  out.push('')
  out.push(
    'A line marked TEST is left out of `metrics` and `funnel`, and says why: opened with utm_source=test, the email is ' +
      "the owner's or a test inbox, the email is a made-up address (example.com), paid $0 with a promo code, " +
      'or no source, no referrer and no email within 10 minutes of one of those (someone testing reopens the quiz many times). ' +
      'That last rule is a guess, a careful one: if a TEST line of that kind looks like a real visitor to you, say so in your report.',
  )
  if (stripe.error) {
    out.push('')
    out.push(`**Stripe could not be read (${stripe.error}): a $0 test order may show as a visitor who paid.**`)
  }
  if (read.length === MAX_OPEN_ROWS) {
    out.push('')
    out.push(`**Only the first ${MAX_OPEN_ROWS} rows of the window are read: use --day for one day at a time.**`)
  }
  out.push('')

  if (shown.length === 0) out.push('(none)')
  for (const row of shown) {
    const reason = reasons.get(row.session_id)
    const parts = [
      minute(row.created_at),
      QUIZZES[quizIdOf(row)].short,
      `stopped at "${stoppedAt(row)}"`,
      maskEmail(row.email),
      `source ${sourceLabel(row)}`,
      `landing ${row.landing_page ?? 'not recorded'}`,
    ]
    const recovery = recoveryNote(row)
    if (recovery) parts.push(recovery)
    if (reason) parts.push(`TEST (${reason})`)
    parts.push(`session ${row.session_id.slice(0, 8)}`)
    out.push(`- ${parts.join(' · ')}`)
  }

  return out.join('\n')
}

// ── emails ─────────────────────────────────────────────────────────────────

interface SentEmail {
  id: string
  to: string[]
  subject: string
  created_at: string
  last_event: string | null
}

// Resend writes "2026-12-16 22:48:34.555000+00": make it a date JavaScript reads
function resendDate(value: string): Date {
  return new Date(value.replace(' ', 'T').replace(/([+-]\d{2})$/, '$1:00'))
}

/** The emails Resend accepted since `since`, newest first. A send Resend refused is not in its log. */
async function fetchSentEmails(since: Date): Promise<{ emails: SentEmail[]; error: string | null; truncated: boolean }> {
  const key = process.env.RESEND_API_KEY
  if (!key) return { emails: [], error: 'RESEND_API_KEY is not set', truncated: false }
  const emails: SentEmail[] = []
  let after: string | null = null
  try {
    for (let page = 0; page < 10; page++) {
      const url = new URL('https://api.resend.com/emails')
      url.searchParams.set('limit', '100')
      if (after) url.searchParams.set('after', after)
      const response = await fetch(url, { headers: { authorization: `Bearer ${key}` }, cache: 'no-store' })
      const body = (await response.json().catch(() => null)) as { data?: SentEmail[]; has_more?: boolean; message?: string } | null
      if (!response.ok || !body?.data) {
        return { emails, error: body?.message ?? `Resend answered ${response.status}`, truncated: false }
      }
      for (const email of body.data) {
        if (resendDate(email.created_at) < since) return { emails, error: null, truncated: false }
        emails.push(email)
      }
      if (!body.has_more || body.data.length === 0) return { emails, error: null, truncated: false }
      after = body.data[body.data.length - 1].id
    }
    return { emails, error: null, truncated: true }
  } catch (err) {
    return { emails, error: err instanceof Error ? err.message : 'Resend request failed', truncated: false }
  }
}

interface QueueRow {
  session_id: string
  status: string
  email: string | null
  quiz: string | null
  recovery_emails_sent: number | null
  recovery_suppressed: boolean | null
  recovery_error?: string | null
  created_at: string
}

// The cron runs every 15 minutes: an email still not sent this long after it was due is stuck
const LATE_AFTER_MS = 45 * 60 * 1000

export async function emailsMarkdown(days: number): Promise<string> {
  const now = new Date()
  const since = new Date(now.getTime() - days * DAY_MS)
  const supabase = createServerClient()

  const [sent, testEmails, queueResult, stoppedResult] = await Promise.all([
    fetchSentEmails(since),
    loadTestEmails(),
    // What the abandoned-cart cron will look at on its next run (same filter as the cron)
    supabase
      .from('submissions')
      .select('*')
      .eq('recovery_suppressed', false)
      .neq('status', 'paid')
      .not('email', 'is', null)
      .lt('recovery_emails_sent', RECOVERY_EMAIL_DELAYS_MINUTES.length)
      .order('created_at', { ascending: true })
      .limit(200),
    // Rows the cron gave up on (migration 012). Before the migration the column is missing: no rows.
    supabase
      .from('submissions')
      .select('*')
      .not('recovery_error', 'is', null)
      .gte('created_at', new Date(now.getTime() - 30 * DAY_MS).toISOString())
      .order('created_at', { ascending: false })
      .limit(50),
  ])

  const isTestAddress = (email: string) => testEmails.has(email.trim().toLowerCase()) || isReservedAddress(email)
  const out: string[] = []
  out.push(`# Emails, last ${days} day(s)`)
  out.push('')
  out.push(
    `Read from Resend, the service that sends every PawCraft email, from ${minute(since)} to ${minute(now)} UTC. ` +
      'A send that Resend refused outright (a malformed or made-up address) never enters this log: look at the abandoned-cart queue below for those.',
  )
  out.push('')

  if (sent.error) {
    out.push(`**Resend's log could not be read (${sent.error}).**`)
    out.push('')
  }
  const byEvent = new Map<string, number>()
  for (const email of sent.emails) {
    const event = email.last_event ?? 'unknown'
    byEvent.set(event, (byEvent.get(event) ?? 0) + 1)
  }
  out.push(
    `${sent.emails.length} emails sent${sent.truncated ? ' (the log was cut at 1,000: shorten --days)' : ''}. ` +
      (sent.emails.length
        ? `By last event: ${Array.from(byEvent.entries()).sort((a, b) => b[1] - a[1]).map(([event, n]) => `${event} ${n}`).join(', ')}. `
        : '') +
      '"delivered" means the recipient\'s mail server accepted it; "bounced" and "complained" are the ones to report.',
  )
  out.push('')
  if (sent.emails.length) {
    out.push('| Sent (UTC) | To | Last event | Subject |')
    out.push('|---|---|---|---|')
    for (const email of sent.emails) {
      const to = email.to.map((address) => `${maskEmail(address)}${isTestAddress(address) ? ' (test)' : ''}`).join(', ')
      out.push(`| ${minute(resendDate(email.created_at))} | ${to} | ${email.last_event ?? 'unknown'} | ${email.subject.replace(/\|/g, '/').slice(0, 90)} |`)
    }
    out.push('')
  }

  // The abandoned-cart queue
  out.push('## Abandoned-cart queue')
  out.push('')
  out.push(
    'People who gave their email and have not paid get four emails: 30 minutes, 24 hours, 72 hours and 120 hours after the quiz was opened. ' +
      'A cron sends what is due every 15 minutes. Each line is one person still in the sequence.',
  )
  out.push('')
  if (queueResult.error) out.push(`**The queue could not be read (Supabase: ${queueResult.error.message}).**`)
  const queue = (queueResult.data ?? []) as unknown as QueueRow[]
  let late = 0
  for (const row of queue) {
    const next = row.recovery_emails_sent ?? 0
    const dueAt = new Date(new Date(row.created_at).getTime() + RECOVERY_EMAIL_DELAYS_MINUTES[next] * 60_000)
    const overdue = now.getTime() - dueAt.getTime()
    const isLate = overdue > LATE_AFTER_MS
    if (isLate) late += 1
    const state =
      overdue < 0
        ? `email ${next + 1} of 4 due ${minute(dueAt)}`
        : isLate
          ? `**LATE: email ${next + 1} of 4 was due ${minute(dueAt)} and has not gone out**`
          : `email ${next + 1} of 4 due now (${minute(dueAt)}), next cron run sends it`
    out.push(
      `- quiz opened ${minute(row.created_at)} · ${QUIZZES[quizIdOf(row)].short} · ${maskEmail(row.email)}${row.email && isTestAddress(row.email) ? ' (test)' : ''} · ` +
        `${state}${row.recovery_error ? ` · last error: ${row.recovery_error}` : ''} · session ${row.session_id.slice(0, 8)}`,
    )
  }
  if (queue.length === 0 && !queueResult.error) out.push('(nobody is waiting for an abandoned-cart email)')
  out.push('')
  out.push(
    late === 0
      ? 'Nothing is late.'
      : `**${late} email(s) late.** One late line with an error is that address; every line late at once is the cron or Resend: an incident.`,
  )
  out.push('')

  const stopped = ((stoppedResult.error ? [] : stoppedResult.data) ?? []) as unknown as QueueRow[]
  const givenUp = stopped.filter((row) => row.recovery_suppressed && row.status !== 'paid')
  out.push('## Addresses the cron gave up on, last 30 days')
  out.push('')
  if (givenUp.length === 0) out.push('(none)')
  for (const row of givenUp) {
    out.push(
      `- quiz opened ${minute(row.created_at)} · ${maskEmail(row.email)}${row.email && isTestAddress(row.email) ? ' (test)' : ''} · ${row.recovery_error} · session ${row.session_id.slice(0, 8)}`,
    )
  }

  return out.join('\n')
}
