// Server-only data layer for the admin dashboard. Uses the service-role
// Supabase client and the Stripe secret key — never import from client code.
import type Stripe from 'stripe'
import { createServerClient } from './supabase'
import { stripe } from './stripe'
import { RECOVERY_EMAIL_SEQUENCE } from './recovery-emails'
import { QUIZZES, QUIZ_IDS, emailStepOf, isQuizId, quizIdOf, type QuizId } from './quizzes'
import { isGoogleAdsVisit } from './ad-guard'

// ── Quiz filter ────────────────────────────────────────────────────────────

/** The whole site, or one quiz */
export type QuizFilter = 'all' | QuizId

export function isQuizFilter(value: unknown): value is QuizFilter {
  return value === 'all' || isQuizId(value)
}

// ── Ranges ─────────────────────────────────────────────────────────────────

export type RangeKey = '7d' | '30d' | '90d' | 'all'

export const RANGES: Record<RangeKey, { label: string; days: number | null }> = {
  '7d':  { label: 'Last 7 days',  days: 7 },
  '30d': { label: 'Last 30 days', days: 30 },
  '90d': { label: 'Last 90 days', days: 90 },
  'all': { label: 'All time',     days: null },
}

export function isRangeKey(value: unknown): value is RangeKey {
  return typeof value === 'string' && value in RANGES
}

function rangeStart(range: RangeKey): Date | null {
  const days = RANGES[range].days
  if (days === null) return null
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000)
}

// ── Rows ───────────────────────────────────────────────────────────────────

interface Row {
  session_id: string
  dog_name: string | null
  dog_breed: string | null
  dog_age: string | null
  problems: string[] | null
  experience: string | null
  living: string | null
  daily_time: number | null
  training_history: string | null
  email: string | null
  current_step: number
  status: 'partial' | 'completed' | 'paid'
  plan_status: 'pending' | 'generating' | 'ready' | 'failed' | null
  stripe_session_id: string | null
  stripe_payment_intent_id: string | null
  recovery_emails_sent: number | null
  recovery_suppressed: boolean | null
  created_at: string
  // Traffic source (migration 007) — undefined until that migration has run
  utm_source?: string | null
  utm_medium?: string | null
  utm_campaign?: string | null
  referrer?: string | null
  landing_page?: string | null
  // Which quiz, and a focused quiz's answers (migration 009) — undefined until it has run
  quiz?: string | null
  quiz_answers?: Record<string, unknown> | null
  // Generation attempts and the log of failed ones (migrations 004 and 010) — undefined until 010 has run
  plan_attempts?: number | null
  plan_error?: string | null
}

const ROW_COLUMNS =
  'session_id, dog_name, dog_breed, dog_age, problems, experience, living, daily_time, training_history, ' +
  'email, current_step, status, plan_status, stripe_session_id, stripe_payment_intent_id, ' +
  'recovery_emails_sent, recovery_suppressed, created_at'

const TRAFFIC_COLUMNS = 'utm_source, utm_medium, utm_campaign, referrer, landing_page'
const QUIZ_COLUMNS = 'quiz, quiz_answers'
const PLAN_LOG_COLUMNS = 'plan_attempts, plan_error'

const PAGE_SIZE = 1000
const MAX_ROWS = 20000

async function fetchRows(since: Date | null): Promise<{ rows: Row[]; hasTraffic: boolean; hasQuiz: boolean }> {
  const supabase = createServerClient()
  const rows: Row[] = []
  let hasTraffic = true
  let hasQuiz = true
  let hasPlanLog = true
  const columns = () =>
    [ROW_COLUMNS, hasTraffic ? TRAFFIC_COLUMNS : '', hasQuiz ? QUIZ_COLUMNS : '', hasPlanLog ? PLAN_LOG_COLUMNS : '']
      .filter(Boolean)
      .join(', ')

  for (let from = 0; from < MAX_ROWS; from += PAGE_SIZE) {
    const fetchPage = (columns: string) => {
      let query = supabase
        .from('submissions')
        .select(columns)
        .order('created_at', { ascending: false })
        .range(from, from + PAGE_SIZE - 1)

      if (since) query = query.gte('created_at', since.toISOString())
      return query
    }

    let { data, error } = await fetchPage(columns())

    // Before migration 010 there is no failure log: the orders just don't show one
    if (error && hasPlanLog && from === 0) {
      hasPlanLog = false
      ;({ data, error } = await fetchPage(columns()))
    }
    // Before migration 009 the quiz columns don't exist: every row is a general-quiz row
    if (error && hasQuiz && from === 0) {
      hasQuiz = false
      ;({ data, error } = await fetchPage(columns()))
    }
    // Before migration 007 the traffic columns don't exist: load the report without them
    if (error && hasTraffic && from === 0) {
      hasTraffic = false
      ;({ data, error } = await fetchPage(columns()))
    }
    if (error) throw new Error(`Supabase: ${error.message}`)

    const page = (data ?? []) as unknown as Row[]
    rows.push(...page)
    if (page.length < PAGE_SIZE) break
  }

  return { rows, hasTraffic, hasQuiz }
}

// ── Stripe revenue ─────────────────────────────────────────────────────────

export interface RevenueStats {
  ok: boolean
  error?: string
  /** All amounts in cents. Only charges matched to a paid submission count. */
  gross: number
  refunded: number
  net: number
  /** Successful charges matched to a paid submission */
  charges: number
  currency: string
  /** Paid submissions whose payment intent had no charge in the fetched window */
  unmatchedOrders: number
  /** Successful charges on the Stripe account that belong to something else */
  ignoredCharges: number
  truncated: boolean
}

export const MAX_CHARGES = 1000

interface ChargeFetch {
  charges: Stripe.Charge[]
  truncated: boolean
  error?: string
}

// The Stripe account may be shared with other products, so charges are only
// counted when their payment intent is recorded on a paid submission.
async function fetchCharges(since: Date | null): Promise<ChargeFetch> {
  if (!process.env.STRIPE_SECRET_KEY) {
    return { charges: [], truncated: false, error: 'STRIPE_SECRET_KEY is not set' }
  }

  try {
    const charges = await stripe.charges
      .list({
        limit: 100,
        ...(since ? { created: { gte: Math.floor(since.getTime() / 1000) } } : {}),
      })
      .autoPagingToArray({ limit: MAX_CHARGES })

    return { charges, truncated: charges.length >= MAX_CHARGES }
  } catch (err) {
    return { charges: [], truncated: false, error: err instanceof Error ? err.message : 'Stripe request failed' }
  }
}

// `paidRows` are the orders being reported on (one quiz, or all of them);
// `allPaidRows` are every quiz's, so another quiz's charge isn't called unrelated.
function computeRevenue(fetched: ChargeFetch, paidRows: Row[], allPaidRows: Row[]): RevenueStats {
  const intents = (list: Row[]) =>
    new Set(list.map((r) => r.stripe_payment_intent_id).filter((id): id is string => Boolean(id)))
  const wanted = intents(paidRows)
  const ours = intents(allPaidRows)

  const base: RevenueStats = {
    ok: false,
    gross: 0,
    refunded: 0,
    net: 0,
    charges: 0,
    currency: 'usd',
    unmatchedOrders: paidRows.length,
    ignoredCharges: 0,
    truncated: fetched.truncated,
  }

  if (fetched.error) return { ...base, error: fetched.error }

  const matched = new Set<string>()
  let gross = 0
  let refunded = 0
  let count = 0
  let ignored = 0
  let currency = 'usd'

  for (const charge of fetched.charges) {
    if (!charge.paid || charge.status !== 'succeeded') continue
    const intent =
      typeof charge.payment_intent === 'string' ? charge.payment_intent : charge.payment_intent?.id
    if (!intent || !wanted.has(intent)) {
      // An order from a quiz outside the current view is ours, just not counted here
      if (!intent || !ours.has(intent)) ignored += 1
      continue
    }
    matched.add(intent)
    gross += charge.amount
    refunded += charge.amount_refunded
    count += 1
    currency = charge.currency
  }

  return {
    ...base,
    ok: true,
    gross,
    refunded,
    net: gross - refunded,
    charges: count,
    currency,
    unmatchedOrders: paidRows.length - matched.size,
    ignoredCharges: ignored,
  }
}

// ── Google Ads: spend, limits, pause state ─────────────────────────────────

export interface AdsCampaignRow {
  id: string
  name: string
  /** US cents */
  spendCents: number
  clicks: number
  /** Paid orders whose utm_campaign is this campaign's name or ID */
  orders: number
}

export interface AdsStats {
  /** False until migration 011 has created the tables */
  available: boolean
  /** When the Google Ads script last reported; null until its first run */
  lastSyncAt: string | null
  /** The ad account's currency (lowercase); null until the first sync */
  accountCurrency: string | null
  /** US dollars per unit of the account currency, from the limits table */
  fxRate: number
  /** Spend in range, in US cents (account currency x fxRate) */
  spendCents: number
  clicks: number
  /** Paid orders in range from a Google Ads click, every quiz */
  orders: number
  /** Stripe revenue of those orders */
  revenue: RevenueStats
  campaigns: AdsCampaignRow[]
  limits: { dailyAdBudgetCents: number; maxCostPerSaleCents: number; stopLossCents: number }
  /** Daily budgets of the enabled campaigns added up, in US cents; null until the first sync */
  budgetTotalCents: number | null
  paused: boolean
  pausedReason: string | null
  pausedAt: string | null
}

interface SpendRow {
  day: string
  campaign_id: string
  campaign_name: string | null
  cost_cents: number
  clicks: number
}

interface LimitsRow {
  daily_ad_budget_cents: number
  max_cost_per_sale_cents: number
  stop_loss_cents: number
  ads_fx_rate: number | string
  ads_paused: boolean
  ads_paused_reason: string | null
  ads_paused_at: string | null
  ads_last_sync_at: string | null
  ads_currency: string | null
  ads_budget_total_cents: number | null
}

interface AdsFetch {
  limits: LimitsRow | null
  spend: SpendRow[]
}

// Before migration 011 neither table exists: the report then shows a note
// instead of the Google Ads card, and everything else loads as before.
async function fetchAds(since: Date | null): Promise<AdsFetch> {
  const supabase = createServerClient()

  const { data: limits, error: limitsError } = await supabase.from('limits').select('*').eq('id', true).maybeSingle()
  if (limitsError || !limits) return { limits: null, spend: [] }

  const spend: SpendRow[] = []
  for (let from = 0; from < MAX_ROWS; from += PAGE_SIZE) {
    let query = supabase
      .from('ad_spend_daily')
      .select('day, campaign_id, campaign_name, cost_cents, clicks')
      .eq('platform', 'google')
      .order('day', { ascending: false })
      .range(from, from + PAGE_SIZE - 1)
    // Spend days are in the ad account's time zone; a day either side of the range's edge is close enough
    if (since) query = query.gte('day', since.toISOString().slice(0, 10))

    const { data, error } = await query
    if (error) return { limits: limits as LimitsRow, spend: [] }
    const page = (data ?? []) as SpendRow[]
    spend.push(...page)
    if (page.length < PAGE_SIZE) break
  }

  return { limits: limits as LimitsRow, spend }
}

function buildAds(fetched: AdsFetch, allRows: Row[], chargeFetch: ChargeFetch): AdsStats {
  const allPaidRows = allRows.filter((r) => r.status === 'paid')
  const adOrders = allPaidRows.filter(isGoogleAdsVisit)
  const revenue = computeRevenue(chargeFetch, adOrders, allPaidRows)

  const { limits } = fetched
  if (!limits) {
    return {
      available: false,
      lastSyncAt: null,
      accountCurrency: null,
      fxRate: 1,
      spendCents: 0,
      clicks: 0,
      orders: adOrders.length,
      revenue,
      campaigns: [],
      limits: { dailyAdBudgetCents: 0, maxCostPerSaleCents: 0, stopLossCents: 0 },
      budgetTotalCents: null,
      paused: false,
      pausedReason: null,
      pausedAt: null,
    }
  }

  const fxRate = Number(limits.ads_fx_rate) > 0 ? Number(limits.ads_fx_rate) : 1
  const toUsd = (cents: number) => Math.round(cents * fxRate)

  // An order belongs to a campaign when the ad link named it: utm_campaign is the
  // campaign's name or its ID (Google's {campaignid}). A bare gclid names none.
  const ordersBy = new Map<string, number>()
  for (const row of adOrders) {
    const key = row.utm_campaign?.trim().toLowerCase()
    if (key) ordersBy.set(key, (ordersBy.get(key) ?? 0) + 1)
  }

  const campaigns = new Map<string, AdsCampaignRow>()
  // Rows come newest first, so the first name seen for a campaign is its current one
  for (const s of fetched.spend) {
    const entry =
      campaigns.get(s.campaign_id) ??
      { id: s.campaign_id, name: s.campaign_name ?? s.campaign_id, spendCents: 0, clicks: 0, orders: 0 }
    entry.spendCents += toUsd(s.cost_cents)
    entry.clicks += s.clicks
    campaigns.set(s.campaign_id, entry)
  }
  for (const entry of campaigns.values()) {
    const byName = ordersBy.get(entry.name.trim().toLowerCase()) ?? 0
    const byId = entry.name === entry.id ? 0 : ordersBy.get(entry.id) ?? 0
    entry.orders = byName + byId
  }

  const list = Array.from(campaigns.values()).sort((a, b) => b.spendCents - a.spendCents)

  return {
    available: true,
    lastSyncAt: limits.ads_last_sync_at,
    accountCurrency: limits.ads_currency,
    fxRate,
    spendCents: list.reduce((sum, c) => sum + c.spendCents, 0),
    clicks: list.reduce((sum, c) => sum + c.clicks, 0),
    orders: adOrders.length,
    revenue,
    campaigns: list,
    limits: {
      dailyAdBudgetCents: limits.daily_ad_budget_cents,
      maxCostPerSaleCents: limits.max_cost_per_sale_cents,
      stopLossCents: limits.stop_loss_cents,
    },
    budgetTotalCents: limits.ads_budget_total_cents === null ? null : toUsd(limits.ads_budget_total_cents),
    paused: Boolean(limits.ads_paused),
    pausedReason: limits.ads_paused_reason,
    pausedAt: limits.ads_paused_at,
  }
}

// ── Aggregations ───────────────────────────────────────────────────────────

export interface FunnelStage {
  key: string
  label: string
  hint: string
  count: number
  /** share of the first stage, 0–1 */
  ofTop: number
  /** share of the previous stage, 0–1 (1 for the first stage) */
  ofPrev: number
}

export interface BreakdownRow {
  label: string
  total: number
  paid: number
  /** The folded tail ("Other"); excluded from the bar scale */
  other?: boolean
}

export interface Breakdown {
  title: string
  rows: BreakdownRow[]
}

export interface SeriesPoint {
  /** ISO date (YYYY-MM-DD) of the bucket start, UTC */
  date: string
  starts: number
  emails: number
  paid: number
}

/** One quiz's own numbers: its funnel, step by step, and who is answering it */
export interface QuizSection {
  id: QuizId
  label: string
  /** Where the quiz lives, e.g. "/start/leash-pulling" */
  path: string
  totals: { opens: number; starts: number; emails: number; checkouts: number; paid: number }
  funnel: FunnelStage[]
  breakdowns: Breakdown[]
}

export interface OrderRow {
  session_id: string
  quiz: QuizId
  created_at: string
  dog_name: string | null
  dog_breed: string | null
  email: string | null
  plan_status: Row['plan_status']
  /** How many generation runs the plan took; null when not recorded */
  plan_attempts: number | null
  /** Failed attempts, one per line, newest last; null when there were none */
  plan_error: string | null
  stripe_payment_intent_id: string | null
}

export interface AbandonedRow {
  session_id: string
  quiz: QuizId
  created_at: string
  dog_name: string | null
  dog_breed: string | null
  email: string | null
  current_step: number
  checkout_started: boolean
  recovery_emails_sent: number
  /** Suppressed after at least one email went out (a real opt-out, not a backfill) */
  unsubscribed: boolean
}

export interface TrafficRow {
  label: string
  /** Quiz opens (every row) */
  opens: number
  /** Step 1 submitted */
  starts: number
  emails: number
  paid: number
  /** Not a real source: rows with no source recorded, or the folded tail */
  muted?: boolean
}

export interface TrafficStats {
  /** False until migration 007 has added the columns */
  available: boolean
  /** Rows in range that carry a recorded source */
  tracked: number
  sources: TrafficRow[]
  campaigns: TrafficRow[]
  landingPages: TrafficRow[]
}

export interface AdminStats {
  range: RangeKey
  /** Everything below except `sections` covers this quiz only ('all' = every quiz) */
  quiz: QuizFilter
  /** False until migration 009 has added the quiz columns (every row then counts as general) */
  quizAvailable: boolean
  /** The quizzes in view, each with its own funnel and answer breakdowns */
  sections: QuizSection[]
  generatedAt: string
  totals: {
    /** Rows created when a quiz page loads (every row) */
    opens: number
    /** Step 1 submitted */
    starts: number
    emails: number
    checkouts: number
    paid: number
    conversion: number       // paid / starts
    emailConversion: number  // paid / emails
  }
  revenue: RevenueStats
  series: { bucket: 'day' | 'week'; points: SeriesPoint[] }
  traffic: TrafficStats
  /** Google Ads spend against the orders it brought; always every quiz, whatever `quiz` is */
  ads: AdsStats
  planHealth: { ready: number; generating: number; pending: number; failed: number }
  recovery: {
    withEmailSent: number
    paidAfterEmail: number
    /** Unpaid, suppressed after ≥1 email — rows suppressed with 0 emails sent are legacy backfills */
    unsubscribed: number
    perEmail: { index: number; label: string; sent: number }[]
  }
  recentOrders: OrderRow[]
  recentAbandoned: AbandonedRow[]
}

const PROBLEM_LABELS: Record<string, string> = {
  leash_pulling: 'Leash pulling',
  recall: "Won't come when called",
  jumping: 'Jumping on people',
  barking: 'Excessive barking',
  aggression: 'Reactivity / aggression',
  separation: 'Separation anxiety',
  destruction: 'Chewing / destruction',
  basic_obedience: 'Basic obedience',
  potty: 'Potty training',
  biting: 'Biting / mouthing',
  stealing: 'Stealing food',
  fearful: 'Fear / anxiety',
  crate_sleep: 'Nights / crate',
}

const AGE_LABELS: Record<string, string> = {
  puppy_under6: 'Puppy (<6 mo)',
  puppy_6to12: 'Young pup (6–12 mo)',
  adolescent: 'Adolescent (1–2 y)',
  adult: 'Adult (2–7 y)',
  senior: 'Senior (7+ y)',
}

const LIVING_LABELS: Record<string, string> = {
  apartment: 'Apartment',
  house_no_garden: 'House, no garden',
  house_garden: 'House + garden',
  rural: 'Rural',
}

const EXPERIENCE_LABELS: Record<string, string> = {
  first_dog: 'First dog',
  some_experience: 'Had dogs before',
  experienced: 'Experienced',
}

const TRAINING_LABELS: Record<string, string> = {
  none: 'None',
  some_home: 'Some at home',
  classes: 'Group classes',
  trainer: 'Private trainer',
}

function reachedStep(row: Row, step: number): boolean {
  return row.current_step >= step || row.status === 'completed' || row.status === 'paid'
}

function hasEmail(row: Row): boolean {
  return Boolean(row.email) || row.status === 'completed' || row.status === 'paid'
}

function ratio(num: number, den: number): number {
  return den > 0 ? num / den : 0
}

// A quiz's funnel: it opens, each of its steps in turn, the email, checkout, paid.
function buildFunnel(rows: Row[], quiz: QuizId): FunnelStage[] {
  const info = QUIZZES[quiz]
  const emailStep = emailStepOf(quiz)

  const defs: { key: string; label: string; hint: string; test: (r: Row) => boolean }[] = [
    { key: 'open', label: 'Opened the quiz', hint: `Row created when ${info.path} loads`, test: () => true },
    ...info.steps.map((label, i) => ({
      key: `step${i + 1}`,
      label: `Step ${i + 1} · ${label}`,
      hint: `current_step ≥ ${i + 1}`,
      test: (r: Row) => reachedStep(r, i + 1),
    })),
    { key: 'email',    label: `Step ${emailStep} · Email captured`, hint: 'status completed or email present',  test: hasEmail },
    { key: 'checkout', label: 'Checkout started',                   hint: 'Stripe Checkout session created',     test: (r) => Boolean(r.stripe_session_id) || r.status === 'paid' },
    { key: 'paid',     label: 'Paid',                               hint: 'Stripe webhook marked the row paid',  test: (r) => r.status === 'paid' },
  ]

  const counts = defs.map((d) => rows.filter(d.test).length)
  const top = counts[0] ?? 0

  return defs.map((d, i) => ({
    key: d.key,
    label: d.label,
    hint: d.hint,
    count: counts[i],
    ofTop: ratio(counts[i], top),
    ofPrev: i === 0 ? (top > 0 ? 1 : 0) : ratio(counts[i], counts[i - 1]),
  }))
}

function breakdown(
  title: string,
  rows: Row[],
  pick: (r: Row) => string[] | string | null | undefined,
  labels: Record<string, string> | null,
  opts: { limit?: number; keepOrder?: string[] } = {},
): Breakdown {
  const map = new Map<string, BreakdownRow>()

  for (const row of rows) {
    const raw = pick(row)
    const values = Array.isArray(raw) ? raw : raw ? [raw] : []
    for (const v of values) {
      const key = String(v).trim()
      if (!key) continue
      const label = labels?.[key] ?? key
      const entry = map.get(label) ?? { label, total: 0, paid: 0 }
      entry.total += 1
      if (row.status === 'paid') entry.paid += 1
      map.set(label, entry)
    }
  }

  let list = Array.from(map.values())

  if (opts.keepOrder) {
    const order = opts.keepOrder.map((k) => labels?.[k] ?? k)
    list.sort((a, b) => order.indexOf(a.label) - order.indexOf(b.label))
  } else {
    list.sort((a, b) => b.total - a.total || a.label.localeCompare(b.label))
  }

  if (opts.limit && list.length > opts.limit) {
    const head = list.slice(0, opts.limit)
    const tail = list.slice(opts.limit)
    head.push({
      label: `Other (${tail.length} more)`,
      total: tail.reduce((s, r) => s + r.total, 0),
      paid: tail.reduce((s, r) => s + r.paid, 0),
      other: true,
    })
    list = head
  }

  return { title, rows: list }
}

// ── Traffic sources ────────────────────────────────────────────────────────

const NOT_TRACKED = 'Not recorded'

const SEARCH_ENGINES = /(^|\.)(google|bing|duckduckgo|yahoo|ecosia|yandex|baidu|brave|startpage|qwant)\./

// A row is tracked once the browser reported where it landed (every row created
// after the tracking went live does). Older rows have nothing to go on.
function isTracked(row: Row): boolean {
  return Boolean(row.landing_page || row.utm_source || row.referrer)
}

// "source / medium", the way analytics tools name a channel
function sourceLabel(row: Row): string {
  if (row.utm_source) return `${row.utm_source} / ${row.utm_medium || '(no medium)'}`
  if (row.referrer) {
    const engine = row.referrer.match(SEARCH_ENGINES)?.[2]
    return engine ? `${engine} / organic` : `${row.referrer} / referral`
  }
  return isTracked(row) ? 'Direct / none' : NOT_TRACKED
}

function trafficTable(rows: Row[], pick: (r: Row) => string | null | undefined, limit: number): TrafficRow[] {
  const map = new Map<string, TrafficRow>()

  for (const row of rows) {
    const label = pick(row)?.trim()
    if (!label) continue
    const entry = map.get(label) ?? { label, opens: 0, starts: 0, emails: 0, paid: 0 }
    entry.opens += 1
    if (reachedStep(row, 1)) entry.starts += 1
    if (hasEmail(row)) entry.emails += 1
    if (row.status === 'paid') entry.paid += 1
    map.set(label, entry)
  }

  // Real sources by volume; the "not recorded" bucket always goes last
  const list = Array.from(map.values()).sort(
    (a, b) =>
      Number(a.label === NOT_TRACKED) - Number(b.label === NOT_TRACKED) ||
      b.opens - a.opens ||
      b.paid - a.paid ||
      a.label.localeCompare(b.label),
  )

  const untracked = list.find((r) => r.label === NOT_TRACKED)
  if (untracked) untracked.muted = true
  const named = list.filter((r) => r.label !== NOT_TRACKED)

  if (named.length > limit) {
    const tail = named.slice(limit)
    named.length = limit
    named.push({
      label: `Other (${tail.length} more)`,
      opens: tail.reduce((n, r) => n + r.opens, 0),
      starts: tail.reduce((n, r) => n + r.starts, 0),
      emails: tail.reduce((n, r) => n + r.emails, 0),
      paid: tail.reduce((n, r) => n + r.paid, 0),
      muted: true,
    })
  }

  return untracked ? [...named, untracked] : named
}

function buildTraffic(rows: Row[], available: boolean): TrafficStats {
  if (!available) return { available, tracked: 0, sources: [], campaigns: [], landingPages: [] }

  return {
    available,
    tracked: rows.filter(isTracked).length,
    sources: trafficTable(rows, sourceLabel, 12),
    campaigns: trafficTable(rows, (r) => r.utm_campaign, 10),
    landingPages: trafficTable(rows, (r) => r.landing_page, 10),
  }
}

function normaliseBreed(value: string | null): string | null {
  if (!value) return null
  const trimmed = value.trim().toLowerCase()
  if (!trimmed) return null
  return trimmed.replace(/\b\w/g, (c) => c.toUpperCase())
}

function dayKey(date: Date): string {
  return date.toISOString().slice(0, 10)
}

function weekStart(date: Date): Date {
  // Monday-based week, UTC
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
  const day = (d.getUTCDay() + 6) % 7
  d.setUTCDate(d.getUTCDate() - day)
  return d
}

function buildSeries(rows: Row[], since: Date | null): AdminStats['series'] {
  const now = new Date()
  const oldest = rows.length ? new Date(rows[rows.length - 1].created_at) : now
  const start = since ?? oldest
  const spanDays = Math.max(1, Math.ceil((now.getTime() - start.getTime()) / 86_400_000))
  const bucket: 'day' | 'week' = spanDays > 90 ? 'week' : 'day'

  const buckets = new Map<string, SeriesPoint>()

  // Pre-fill every bucket so gaps render as zero
  const cursor = bucket === 'week' ? weekStart(start) : new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()))
  while (cursor <= now) {
    const key = dayKey(cursor)
    buckets.set(key, { date: key, starts: 0, emails: 0, paid: 0 })
    cursor.setUTCDate(cursor.getUTCDate() + (bucket === 'week' ? 7 : 1))
  }

  for (const row of rows) {
    const created = new Date(row.created_at)
    const key = dayKey(bucket === 'week' ? weekStart(created) : created)
    const point = buckets.get(key) ?? { date: key, starts: 0, emails: 0, paid: 0 }
    if (reachedStep(row, 1)) point.starts += 1
    if (hasEmail(row)) point.emails += 1
    if (row.status === 'paid') point.paid += 1
    buckets.set(key, point)
  }

  const points = Array.from(buckets.values()).sort((a, b) => a.date.localeCompare(b.date))
  return { bucket, points }
}

// ── Public entry point ─────────────────────────────────────────────────────

const isCheckout = (r: Row) => Boolean(r.stripe_session_id) || r.status === 'paid'

/** Who is answering a quiz: the dog, then the quiz's own questions */
function quizBreakdowns(rows: Row[], quiz: QuizId): Breakdown[] {
  const dog = [
    breakdown('Breeds', rows, (r) => normaliseBreed(r.dog_breed), null, { limit: 8 }),
    breakdown('Dog age', rows, (r) => r.dog_age, AGE_LABELS, { keepOrder: Object.keys(AGE_LABELS) }),
  ]

  if (quiz === 'general') {
    return [
      dog[0],
      breakdown('Problems selected', rows, (r) => r.problems, PROBLEM_LABELS),
      dog[1],
      breakdown('Living situation', rows, (r) => r.living, LIVING_LABELS, { keepOrder: Object.keys(LIVING_LABELS) }),
      breakdown('Owner experience', rows, (r) => r.experience, EXPERIENCE_LABELS, { keepOrder: Object.keys(EXPERIENCE_LABELS) }),
      breakdown('Training history', rows, (r) => r.training_history, TRAINING_LABELS, { keepOrder: Object.keys(TRAINING_LABELS) }),
    ]
  }

  // A focused quiz: one breakdown per question, from its stored answers
  const answer = (r: Row, key: string): string | string[] | null => {
    const value = r.quiz_answers?.[key]
    if (typeof value === 'string') return value
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : null
  }
  return [
    ...dog,
    ...QUIZZES[quiz].breakdowns.map((def) =>
      breakdown(
        def.title,
        rows,
        (r) => answer(r, def.key),
        Object.fromEntries(def.options.map((o) => [o.value, o.short])),
        { keepOrder: def.options.map((o) => o.value) },
      ),
    ),
  ]
}

function buildSection(rows: Row[], quiz: QuizId): QuizSection {
  return {
    id: quiz,
    label: QUIZZES[quiz].label,
    path: QUIZZES[quiz].path,
    totals: {
      opens: rows.length,
      starts: rows.filter((r) => reachedStep(r, 1)).length,
      emails: rows.filter(hasEmail).length,
      checkouts: rows.filter(isCheckout).length,
      paid: rows.filter((r) => r.status === 'paid').length,
    },
    funnel: buildFunnel(rows, quiz),
    breakdowns: quizBreakdowns(rows, quiz),
  }
}

export async function getAdminStats(range: RangeKey, quiz: QuizFilter = 'all'): Promise<AdminStats> {
  const since = rangeStart(range)

  const [{ rows: allRows, hasTraffic, hasQuiz }, chargeFetch, adsFetch] = await Promise.all([
    fetchRows(since),
    fetchCharges(since),
    fetchAds(since),
  ])

  // Everything below is about the quiz in view; `allRows` is only used to tell
  // another quiz's Stripe charge from a charge that isn't ours at all.
  const rows = quiz === 'all' ? allRows : allRows.filter((r) => quizIdOf(r) === quiz)
  const sections = (quiz === 'all' ? QUIZ_IDS : [quiz]).map((id) =>
    buildSection(allRows.filter((r) => quizIdOf(r) === id), id),
  )

  const paidRows = rows.filter((r) => r.status === 'paid')
  const startedRows = rows.filter((r) => reachedStep(r, 1))
  const revenue = computeRevenue(chargeFetch, paidRows, allRows.filter((r) => r.status === 'paid'))
  const emailRows = rows.filter(hasEmail)
  const checkoutRows = rows.filter(isCheckout)

  const planHealth = { ready: 0, generating: 0, pending: 0, failed: 0 }
  for (const row of paidRows) {
    const status = row.plan_status ?? 'pending'
    if (status in planHealth) planHealth[status as keyof typeof planHealth] += 1
  }

  const withEmailSent = rows.filter((r) => (r.recovery_emails_sent ?? 0) > 0)
  const recovery = {
    withEmailSent: withEmailSent.length,
    paidAfterEmail: withEmailSent.filter((r) => r.status === 'paid').length,
    unsubscribed: rows.filter(
      (r) => r.recovery_suppressed && r.status !== 'paid' && (r.recovery_emails_sent ?? 0) > 0,
    ).length,
    perEmail: RECOVERY_EMAIL_SEQUENCE.map((_, i) => ({
      index: i + 1,
      label: ['30 min', '24 h', '72 h', '120 h'][i] ?? `#${i + 1}`,
      sent: rows.filter((r) => (r.recovery_emails_sent ?? 0) >= i + 1).length,
    })),
  }

  const recentOrders: OrderRow[] = paidRows.slice(0, 15).map((r) => ({
    session_id: r.session_id,
    quiz: quizIdOf(r),
    created_at: r.created_at,
    dog_name: r.dog_name,
    dog_breed: r.dog_breed,
    email: r.email,
    plan_status: r.plan_status,
    plan_attempts: r.plan_attempts ?? null,
    plan_error: r.plan_error?.trim() || null,
    stripe_payment_intent_id: r.stripe_payment_intent_id,
  }))

  const recentAbandoned: AbandonedRow[] = rows
    .filter((r) => r.status !== 'paid' && hasEmail(r))
    .slice(0, 15)
    .map((r) => ({
      session_id: r.session_id,
      quiz: quizIdOf(r),
      created_at: r.created_at,
      dog_name: r.dog_name,
      dog_breed: r.dog_breed,
      email: r.email,
      current_step: r.current_step,
      checkout_started: Boolean(r.stripe_session_id),
      recovery_emails_sent: r.recovery_emails_sent ?? 0,
      unsubscribed: Boolean(r.recovery_suppressed) && (r.recovery_emails_sent ?? 0) > 0,
    }))

  return {
    range,
    quiz,
    quizAvailable: hasQuiz,
    sections,
    generatedAt: new Date().toISOString(),
    totals: {
      opens: rows.length,
      starts: startedRows.length,
      emails: emailRows.length,
      checkouts: checkoutRows.length,
      paid: paidRows.length,
      conversion: ratio(paidRows.length, startedRows.length),
      emailConversion: ratio(paidRows.length, emailRows.length),
    },
    revenue,
    series: buildSeries(rows, since),
    traffic: buildTraffic(rows, hasTraffic),
    ads: buildAds(adsFetch, allRows, chargeFetch),
    planHealth,
    recovery,
    recentOrders,
    recentAbandoned,
  }
}
