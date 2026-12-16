// Server-only: the live business figures behind the system dashboard and the agents'
// brief. Uses the service-role Supabase client and the Stripe secret key.
//
// Two clocks, on purpose:
//   - the quiz funnel (opens, starts, emails, checkouts) is counted on the day the
//     quiz was opened (submissions.created_at);
//   - orders and revenue are counted on the day the money came in (Stripe Checkout
//     sessions), so a quiz opened on Monday and paid on Wednesday after a recovery
//     email is Wednesday's revenue.
// All days are UTC days, like the admin dashboard.
//
// Tests are not visitors (lib/system/tests.ts): a quiz opened by the owner or with
// utm_source=test is left out of the funnel and counted apart, as testOpens.
import type Stripe from 'stripe'
import { createServerClient } from '../supabase'
import { stripe } from '../stripe'
import { QUIZZES, QUIZ_IDS, quizIdOf, type QuizId } from '../quizzes'
import { findTests, freeSessionIds, loadTestEmails } from './tests'

const DAY_MS = 86_400_000
export const METRIC_DAYS = 30

interface Row {
  session_id: string
  status: 'partial' | 'completed' | 'paid'
  plan_status: string | null
  plan_attempts: number | null
  plan_error: string | null
  current_step: number
  email: string | null
  dog_name: string | null
  dog_breed: string | null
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

const ROW_COLUMNS =
  'session_id, status, plan_status, plan_attempts, plan_error, current_step, email, dog_name, dog_breed, ' +
  'stripe_session_id, recovery_emails_sent, utm_source, utm_medium, referrer, landing_page, quiz, created_at, updated_at'

export interface DayMetrics {
  /** UTC day, YYYY-MM-DD */
  date: string
  opens: number
  starts: number
  emails: number
  checkouts: number
  /** Quizzes opened that day by the owner or a test: left out of the four counts above */
  testOpens: number
  /** Plans paid that day (Stripe), with money collected */
  orders: number
  /** Plans "bought" for $0 with a 100% promo code: the owner's tests, never counted as orders */
  freeOrders: number
  /** Add-on purchases made after the order, from the training space */
  addonOrders: number
  /** Everything Stripe collected that day for PawCraft, in cents, after promo codes, before refunds */
  revenueCents: number
}

export interface PeriodTotals {
  opens: number
  starts: number
  emails: number
  checkouts: number
  testOpens: number
  orders: number
  freeOrders: number
  addonOrders: number
  revenueCents: number
  /** orders / starts, 0 to 1 */
  conversion: number
}

export interface SourceRow {
  label: string
  opens: number
  starts: number
  emails: number
  paid: number
}

export interface DeliveryIssue {
  kind: 'plan' | 'addon'
  session_id: string
  what: string
  status: string
  attempts: number
  /** Newest line of the failure log, if any */
  lastError: string | null
  since: string
}

export interface SystemMetrics {
  generatedAt: string
  /** Oldest first, METRIC_DAYS days ending today */
  days: DayMetrics[]
  today: DayMetrics
  yesterday: DayMetrics
  last7: PeriodTotals
  prev7: PeriodTotals
  last30: PeriodTotals
  /** The 7 days ending today, per quiz (funnel cohort) */
  quizzes7d: { id: QuizId; label: string; opens: number; starts: number; emails: number; paid: number }[]
  sources7d: SourceRow[]
  landingPages7d: SourceRow[]
  /** Paid plans and add-ons that are failed, or not delivered 20 minutes after payment */
  deliveryIssues: DeliveryIssue[]
  /** Paid orders of the last 30 days by plan status */
  planHealth: { ready: number; generating: number; pending: number; failed: number }
  recovery7d: { emailed: number; paidAfterEmail: number }
  /** Set when Stripe could not be read: orders and revenue are then missing */
  stripeError: string | null
}

function dayKey(date: Date): string {
  return date.toISOString().slice(0, 10)
}

function emptyDay(date: string): DayMetrics {
  return { date, opens: 0, starts: 0, emails: 0, checkouts: 0, testOpens: 0, orders: 0, freeOrders: 0, addonOrders: 0, revenueCents: 0 }
}

function reachedStep1(row: Row): boolean {
  return row.current_step >= 1 || row.status !== 'partial'
}

function hasEmail(row: Row): boolean {
  return Boolean(row.email) || row.status !== 'partial'
}

function startedCheckout(row: Row): boolean {
  return Boolean(row.stripe_session_id) || row.status === 'paid'
}

async function fetchRows(since: Date): Promise<Row[]> {
  const supabase = createServerClient()
  const rows: Row[] = []
  const PAGE = 1000
  for (let from = 0; from < 30_000; from += PAGE) {
    const { data, error } = await supabase
      .from('submissions')
      .select(ROW_COLUMNS)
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

interface AddonRow {
  session_id: string
  addon_id: string
  status: string
  attempts: number | null
  created_at: string
  updated_at: string
}

// Add-ons that are not delivered. Before migration 008 the table does not exist: no add-ons, no issues.
async function fetchOpenAddons(): Promise<AddonRow[]> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('submission_addons')
    .select('session_id, addon_id, status, attempts, created_at, updated_at')
    .in('status', ['pending', 'generating', 'failed'])
    .order('created_at', { ascending: false })
    .limit(200)
  if (error) return []
  return (data ?? []) as unknown as AddonRow[]
}

// Paid Checkout sessions of the window. The Stripe account is shared with other
// products, so a session only counts when it carries our metadata and comes back
// to a PawCraft URL.
export async function fetchSessions(since: Date): Promise<{ sessions: Stripe.Checkout.Session[]; error: string | null }> {
  if (!process.env.STRIPE_SECRET_KEY) return { sessions: [], error: 'STRIPE_SECRET_KEY is not set' }
  try {
    const all = await stripe.checkout.sessions
      .list({ limit: 100, status: 'complete', created: { gte: Math.floor(since.getTime() / 1000) } })
      .autoPagingToArray({ limit: 3000 })
    const ours = all.filter(
      (s) => Boolean(s.metadata?.session_id) && /pawcraft/i.test(s.success_url ?? '') && s.payment_status !== 'unpaid',
    )
    return { sessions: ours, error: null }
  } catch (err) {
    return { sessions: [], error: err instanceof Error ? err.message : 'Stripe request failed' }
  }
}

function sum(days: DayMetrics[]): PeriodTotals {
  const t = { opens: 0, starts: 0, emails: 0, checkouts: 0, testOpens: 0, orders: 0, freeOrders: 0, addonOrders: 0, revenueCents: 0 }
  for (const d of days) {
    t.opens += d.opens
    t.starts += d.starts
    t.emails += d.emails
    t.checkouts += d.checkouts
    t.testOpens += d.testOpens
    t.orders += d.orders
    t.freeOrders += d.freeOrders
    t.addonOrders += d.addonOrders
    t.revenueCents += d.revenueCents
  }
  return { ...t, conversion: t.starts > 0 ? t.orders / t.starts : 0 }
}

const SEARCH_ENGINES = /(^|\.)(google|bing|duckduckgo|yahoo|ecosia|yandex|baidu|brave|startpage|qwant)\./
const AI_ENGINES = /(^|\.)(chatgpt|openai|perplexity|claude|gemini|copilot)\./

// "source / medium", the way the admin names a channel, with AI assistants called out
export function sourceLabel(row: {
  utm_source: string | null
  utm_medium: string | null
  referrer: string | null
  landing_page: string | null
}): string {
  if (row.utm_source) return `${row.utm_source} / ${row.utm_medium || '(no medium)'}`
  if (row.referrer) {
    const engine = row.referrer.match(SEARCH_ENGINES)?.[2]
    if (engine) return `${engine} / organic`
    const ai = row.referrer.match(AI_ENGINES)?.[2]
    return ai ? `${ai} / ai` : `${row.referrer} / referral`
  }
  return row.landing_page ? 'Direct / none' : 'Not recorded'
}

function table(rows: Row[], pick: (r: Row) => string | null | undefined, limit: number): SourceRow[] {
  const map = new Map<string, SourceRow>()
  for (const row of rows) {
    const label = pick(row)?.trim()
    if (!label) continue
    const entry = map.get(label) ?? { label, opens: 0, starts: 0, emails: 0, paid: 0 }
    entry.opens += 1
    if (reachedStep1(row)) entry.starts += 1
    if (hasEmail(row)) entry.emails += 1
    if (row.status === 'paid') entry.paid += 1
    map.set(label, entry)
  }
  return Array.from(map.values())
    .sort((a, b) => b.opens - a.opens || b.paid - a.paid || a.label.localeCompare(b.label))
    .slice(0, limit)
}

const STUCK_AFTER_MS = 20 * 60 * 1000

export async function getSystemMetrics(): Promise<SystemMetrics> {
  const now = new Date()
  const todayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
  const since = new Date(todayStart.getTime() - (METRIC_DAYS - 1) * DAY_MS)

  const [rows, stripeResult, openAddons, testEmails] = await Promise.all([
    fetchRows(since),
    fetchSessions(since),
    fetchOpenAddons(),
    loadTestEmails(),
  ])

  // Visitors on one side, tests on the other. Delivery (further down) still looks at
  // every paid row: a test order that fails is a real platform problem.
  const testIds = findTests(rows, { emails: testEmails, freeSessions: freeSessionIds(stripeResult.sessions) })
  const visitors = rows.filter((row) => !testIds.has(row.session_id))
  const tests = rows.filter((row) => testIds.has(row.session_id))

  const byDate = new Map<string, DayMetrics>()
  for (let i = 0; i < METRIC_DAYS; i++) {
    const key = dayKey(new Date(since.getTime() + i * DAY_MS))
    byDate.set(key, emptyDay(key))
  }

  for (const row of visitors) {
    const day = byDate.get(dayKey(new Date(row.created_at)))
    if (!day) continue
    day.opens += 1
    if (reachedStep1(row)) day.starts += 1
    if (hasEmail(row)) day.emails += 1
    if (startedCheckout(row)) day.checkouts += 1
  }
  for (const row of tests) {
    const day = byDate.get(dayKey(new Date(row.created_at)))
    if (day) day.testOpens += 1
  }

  for (const session of stripeResult.sessions) {
    const day = byDate.get(dayKey(new Date(session.created * 1000)))
    if (!day) continue
    const amount = session.amount_total ?? 0
    if (amount === 0) day.freeOrders += 1
    else if (session.metadata?.kind === 'addon') day.addonOrders += 1
    else day.orders += 1
    day.revenueCents += amount
  }

  const days = Array.from(byDate.values())
  const today = days[days.length - 1]
  const yesterday = days[days.length - 2]

  const weekStart = new Date(todayStart.getTime() - 6 * DAY_MS)
  const weekRows = visitors.filter((r) => new Date(r.created_at) >= weekStart)

  // Delivery: anything paid that is failed, or still not ready 20 minutes after its last change
  const deliveryIssues: DeliveryIssue[] = []
  const planHealth = { ready: 0, generating: 0, pending: 0, failed: 0 }
  for (const row of rows) {
    if (row.status !== 'paid') continue
    const status = row.plan_status ?? 'pending'
    if (status in planHealth) planHealth[status as keyof typeof planHealth] += 1
    const stale = now.getTime() - new Date(row.updated_at).getTime() > STUCK_AFTER_MS
    if (status === 'failed' || (status !== 'ready' && stale)) {
      deliveryIssues.push({
        kind: 'plan',
        session_id: row.session_id,
        what: `Plan de ${row.dog_name || 'chien sans nom'}${row.dog_breed ? ` (${row.dog_breed})` : ''}`,
        status,
        attempts: row.plan_attempts ?? 0,
        lastError: row.plan_error?.trim().split('\n').pop() ?? null,
        since: row.updated_at,
      })
    }
  }
  for (const addon of openAddons) {
    const stale = now.getTime() - new Date(addon.updated_at).getTime() > STUCK_AFTER_MS
    if (addon.status === 'failed' || stale) {
      deliveryIssues.push({
        kind: 'addon',
        session_id: addon.session_id,
        what: `Add-on ${addon.addon_id}`,
        status: addon.status,
        attempts: addon.attempts ?? 0,
        lastError: null,
        since: addon.updated_at,
      })
    }
  }

  const emailed = weekRows.filter((r) => (r.recovery_emails_sent ?? 0) > 0)

  return {
    generatedAt: now.toISOString(),
    days,
    today,
    yesterday,
    last7: sum(days.slice(-7)),
    prev7: sum(days.slice(-14, -7)),
    last30: sum(days),
    quizzes7d: QUIZ_IDS.map((id) => {
      const quizRows = weekRows.filter((r) => quizIdOf(r) === id)
      return {
        id,
        label: QUIZZES[id].label,
        opens: quizRows.length,
        starts: quizRows.filter(reachedStep1).length,
        emails: quizRows.filter(hasEmail).length,
        paid: quizRows.filter((r) => r.status === 'paid').length,
      }
    }),
    sources7d: table(weekRows, sourceLabel, 12),
    landingPages7d: table(weekRows, (r) => r.landing_page, 12),
    deliveryIssues,
    planHealth,
    recovery7d: { emailed: emailed.length, paidAfterEmail: emailed.filter((r) => r.status === 'paid').length },
    stripeError: stripeResult.error,
  }
}
