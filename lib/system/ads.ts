// Server-only: Google Ads, as the SEA agent reads and drives it.
//
// The agents have no Google Ads API access. A script that lives inside the Google
// Ads account (scripts/system/google-ads-bridge.js, scheduled hourly there) is the
// bridge: every hour it asks this site what to read (`bridgePlan`), runs those
// queries, applies the changes the SEA agent queued, and posts the result back
// (`receiveBridgeReport`). The agent reads the last report with `sys.mjs ads …` and
// queues changes with `sys.mjs ads-do`.
//
// Two documents, kept with the system's settings (system_items, type 'setting'):
//   ads_snapshot   the last report: one table per query
//   ads_queue      the changes asked for, and what became of each (the change log)
//
// Guard rails live in three places on purpose: here (what may be queued), in the
// script (what may be applied: one campaign only, a daily budget ceiling the agents
// cannot edit), and in agents/sea/SKILL.md (what needs the owner's approval).
import { createServerClient } from '../supabase'
import { fetchSessions } from './metrics'
import { getItem } from './store'
import { findTests, freeSessionIds, loadTestEmails } from './tests'

/** The only campaign the bridge reads and changes. The account holds others. */
export const ADS_CAMPAIGN = 'BOFU'
/** Daily budget ceiling, in the account's currency. The script holds the same number. */
export const ADS_MAX_DAILY_BUDGET = 30
/** Highest bid or bid limit an agent may set, in the account's currency */
export const ADS_MAX_CPC = 4
/** Where every ad must land */
const SITE_PREFIX = 'https://www.pawcraftplan.com/'

const DAY_MS = 86_400_000
const SETTING_TYPE = 'setting'
const SNAPSHOT_KEY = 'ads_snapshot'
const QUEUE_KEY = 'ads_queue'

export class AdsError extends Error {}

// ── Storage ────────────────────────────────────────────────────────────────

async function readDoc<T>(key: string): Promise<T | null> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('system_items')
    .select('data')
    .eq('type', SETTING_TYPE)
    .eq('title', key)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) throw new Error(`Supabase: ${error.message}`)
  return ((data as { data: T | null } | null)?.data ?? null) as T | null
}

async function writeDoc(key: string, value: unknown): Promise<void> {
  const supabase = createServerClient()
  const { data: existing, error: readError } = await supabase
    .from('system_items')
    .select('id')
    .eq('type', SETTING_TYPE)
    .eq('title', key)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (readError) throw new Error(`Supabase: ${readError.message}`)
  const id = (existing as { id: string } | null)?.id
  const { error } = id
    ? await supabase.from('system_items').update({ data: value }).eq('id', id)
    : await supabase.from('system_items').insert({ type: SETTING_TYPE, agent: 'owner', title: key, data: value, status: 'active' })
  if (error) throw new Error(`Supabase: ${error.message}`)
}

// ── What the script reads ──────────────────────────────────────────────────

type Cell = unknown
interface QueryResult {
  fields: string[]
  rows: Cell[][]
  error?: string
  truncated?: boolean
}
interface CustomResult extends QueryResult {
  query: string
  ranAt: string
}
interface Snapshot {
  receivedAt: string
  ranAt?: string
  scriptVersion?: string
  maxDailyBudget?: number
  account?: { id?: string; name?: string; currency?: string; timeZone?: string }
  results: Record<string, QueryResult>
  custom?: Record<string, CustomResult>
}

const day = (date: Date) => date.toISOString().slice(0, 10)

/** The queries of one run. One table each; a query that fails loses only its table. */
function buildQueries(now: Date): { name: string; query: string }[] {
  const C = `campaign.name = '${ADS_CAMPAIGN}'`
  const today = day(now)
  const between = (days: number) => `segments.date BETWEEN '${day(new Date(now.getTime() - (days - 1) * DAY_MS))}' AND '${today}'`
  const M = 'metrics.impressions, metrics.clicks, metrics.cost_micros, metrics.conversions, metrics.conversions_value'
  return [
    {
      name: 'customer',
      query:
        'SELECT customer.id, customer.descriptive_name, customer.currency_code, customer.time_zone, customer.auto_tagging_enabled, customer.final_url_suffix, customer.tracking_url_template FROM customer',
    },
    {
      name: 'campaign',
      query:
        'SELECT campaign.id, campaign.name, campaign.resource_name, campaign.status, campaign.serving_status, campaign.advertising_channel_type, campaign.bidding_strategy_type, ' +
        'campaign.target_spend.cpc_bid_ceiling_micros, campaign.maximize_conversions.target_cpa_micros, campaign.target_cpa.target_cpa_micros, ' +
        'campaign.network_settings.target_google_search, campaign.network_settings.target_search_network, campaign.network_settings.target_content_network, campaign.network_settings.target_partner_search_network, ' +
        'campaign.geo_target_type_setting.positive_geo_target_type, campaign.geo_target_type_setting.negative_geo_target_type, ' +
        'campaign.final_url_suffix, campaign.tracking_url_template, campaign_budget.amount_micros, campaign_budget.delivery_method, campaign_budget.explicitly_shared ' +
        `FROM campaign WHERE ${C}`,
    },
    { name: 'campaign_status', query: `SELECT campaign.id, campaign.primary_status, campaign.primary_status_reasons, campaign.optimization_score FROM campaign WHERE ${C}` },
    { name: 'campaign_ai_max', query: `SELECT campaign.id, campaign.ai_max_setting.enable_ai_max FROM campaign WHERE ${C}` },
    { name: 'campaign_goals', query: `SELECT campaign.id, campaign.selective_optimization.conversion_actions FROM campaign WHERE ${C}` },
    {
      name: 'campaign_conversion_goals',
      query: `SELECT campaign.name, campaign_conversion_goal.category, campaign_conversion_goal.origin, campaign_conversion_goal.biddable FROM campaign_conversion_goal WHERE ${C}`,
    },
    {
      name: 'campaign_daily',
      query:
        `SELECT segments.date, ${M}, metrics.all_conversions, metrics.search_impression_share, metrics.search_budget_lost_impression_share, metrics.search_rank_lost_impression_share, ` +
        `metrics.search_top_impression_share, metrics.search_absolute_top_impression_share FROM campaign WHERE ${C} AND ${between(60)} ORDER BY segments.date`,
    },
    { name: 'ad_groups', query: `SELECT ad_group.id, ad_group.name, ad_group.status, ad_group.type, ad_group.cpc_bid_micros FROM ad_group WHERE ${C} AND ad_group.status != 'REMOVED'` },
    { name: 'ad_group_daily', query: `SELECT segments.date, ad_group.id, ${M} FROM ad_group WHERE ${C} AND ${between(60)}` },
    {
      name: 'keywords',
      query:
        'SELECT ad_group.id, ad_group.name, ad_group_criterion.criterion_id, ad_group_criterion.keyword.text, ad_group_criterion.keyword.match_type, ad_group_criterion.status, ' +
        'ad_group_criterion.negative, ad_group_criterion.cpc_bid_micros, ad_group_criterion.effective_cpc_bid_micros, ad_group_criterion.approval_status, ad_group_criterion.final_urls ' +
        `FROM ad_group_criterion WHERE ${C} AND ad_group_criterion.type = 'KEYWORD' AND ad_group_criterion.status != 'REMOVED' AND ad_group.status != 'REMOVED'`,
    },
    {
      name: 'keyword_quality',
      query:
        'SELECT ad_group_criterion.criterion_id, ad_group.id, ad_group_criterion.quality_info.quality_score, ad_group_criterion.quality_info.creative_quality_score, ' +
        'ad_group_criterion.quality_info.post_click_quality_score, ad_group_criterion.quality_info.search_predicted_ctr, ' +
        'ad_group_criterion.position_estimates.first_page_cpc_micros, ad_group_criterion.position_estimates.top_of_page_cpc_micros ' +
        `FROM ad_group_criterion WHERE ${C} AND ad_group_criterion.type = 'KEYWORD' AND ad_group_criterion.negative = FALSE AND ad_group_criterion.status != 'REMOVED'`,
    },
    { name: 'keyword_daily', query: `SELECT segments.date, ad_group.id, ad_group_criterion.criterion_id, ${M} FROM keyword_view WHERE ${C} AND ${between(60)}` },
    {
      name: 'campaign_negatives',
      query: `SELECT campaign_criterion.criterion_id, campaign_criterion.keyword.text, campaign_criterion.keyword.match_type FROM campaign_criterion WHERE ${C} AND campaign_criterion.type = 'KEYWORD' AND campaign_criterion.negative = TRUE`,
    },
    {
      name: 'campaign_criteria',
      query:
        'SELECT campaign_criterion.criterion_id, campaign_criterion.type, campaign_criterion.negative, campaign_criterion.bid_modifier, campaign_criterion.location.geo_target_constant, ' +
        'campaign_criterion.language.language_constant, campaign_criterion.device.type, campaign_criterion.ad_schedule.day_of_week, campaign_criterion.ad_schedule.start_hour, campaign_criterion.ad_schedule.end_hour, ' +
        `campaign_criterion.user_list.user_list FROM campaign_criterion WHERE ${C} AND campaign_criterion.type IN ('LOCATION', 'LANGUAGE', 'DEVICE', 'AD_SCHEDULE', 'USER_LIST')`,
    },
    ...[30, 7].map((days) => ({
      name: `search_terms_${days}d`,
      query:
        'SELECT search_term_view.search_term, search_term_view.status, segments.search_term_match_type, segments.keyword.info.text, segments.keyword.info.match_type, ad_group.id, ad_group.name, ' +
        `${M} FROM search_term_view WHERE ${C} AND ${between(days)} ORDER BY metrics.cost_micros DESC, metrics.impressions DESC LIMIT 1200`,
    })),
    {
      name: 'ads',
      query:
        'SELECT ad_group.id, ad_group.name, ad_group_ad.ad.id, ad_group_ad.status, ad_group_ad.ad.type, ad_group_ad.ad.final_urls, ad_group_ad.ad.responsive_search_ad.headlines, ' +
        'ad_group_ad.ad.responsive_search_ad.descriptions, ad_group_ad.ad.responsive_search_ad.path1, ad_group_ad.ad.responsive_search_ad.path2, ad_group_ad.ad_strength, ' +
        `ad_group_ad.policy_summary.approval_status, ad_group_ad.policy_summary.review_status FROM ad_group_ad WHERE ${C} AND ad_group_ad.status != 'REMOVED'`,
    },
    { name: 'ad_daily', query: `SELECT segments.date, ad_group_ad.ad.id, ${M} FROM ad_group_ad WHERE ${C} AND ${between(60)}` },
    {
      name: 'campaign_assets',
      query:
        'SELECT campaign_asset.field_type, campaign_asset.status, asset.type, asset.name, asset.final_urls, asset.sitelink_asset.link_text, asset.sitelink_asset.description1, asset.sitelink_asset.description2, ' +
        `asset.callout_asset.callout_text, asset.structured_snippet_asset.header, asset.structured_snippet_asset.values, campaign.name FROM campaign_asset WHERE ${C} AND campaign_asset.status != 'REMOVED'`,
    },
    {
      name: 'conversion_actions',
      query:
        'SELECT conversion_action.id, conversion_action.name, conversion_action.status, conversion_action.type, conversion_action.category, conversion_action.primary_for_goal, ' +
        'conversion_action.counting_type, conversion_action.include_in_conversions_metric, conversion_action.click_through_lookback_window_days, conversion_action.value_settings.default_value, ' +
        'conversion_action.value_settings.default_currency_code, conversion_action.value_settings.always_use_default_value, conversion_action.attribution_model_settings.attribution_model ' +
        "FROM conversion_action WHERE conversion_action.status != 'REMOVED'",
    },
    {
      name: 'conversions_daily',
      query: `SELECT segments.date, segments.conversion_action_name, metrics.conversions, metrics.conversions_value, metrics.all_conversions FROM campaign WHERE ${C} AND ${between(60)}`,
    },
    { name: 'devices_30d', query: `SELECT segments.device, ${M} FROM campaign WHERE ${C} AND ${between(30)}` },
    { name: 'hours_30d', query: `SELECT segments.day_of_week, segments.hour, ${M} FROM campaign WHERE ${C} AND ${between(30)}` },
    { name: 'regions_30d', query: `SELECT segments.geo_target_region, geographic_view.location_type, ${M}, campaign.name FROM geographic_view WHERE ${C} AND ${between(30)}` },
    {
      name: 'us_states',
      query: "SELECT geo_target_constant.resource_name, geo_target_constant.name FROM geo_target_constant WHERE geo_target_constant.country_code = 'US' AND geo_target_constant.target_type = 'State'",
    },
    {
      name: 'landing_pages_30d',
      query: `SELECT landing_page_view.unexpanded_final_url, metrics.impressions, metrics.clicks, metrics.cost_micros, metrics.mobile_friendly_clicks_percentage, metrics.speed_score, campaign.name FROM landing_page_view WHERE ${C} AND ${between(30)}`,
    },
    {
      name: 'changes',
      query:
        'SELECT change_event.change_date_time, change_event.change_resource_type, change_event.resource_change_operation, change_event.client_type, change_event.changed_fields, ' +
        'change_event.campaign, change_event.ad_group FROM change_event WHERE change_event.change_date_time DURING LAST_14_DAYS ORDER BY change_event.change_date_time DESC LIMIT 300',
    },
    { name: 'recommendations', query: 'SELECT recommendation.type, recommendation.campaign, recommendation.dismissed FROM recommendation' },
    { name: 'user_lists', query: "SELECT user_list.id, user_list.name, user_list.size_for_search, user_list.membership_life_span, user_list.eligible_for_search FROM user_list WHERE user_list.membership_status = 'OPEN'" },
  ]
}

// ── The changes an agent may ask for ───────────────────────────────────────

type Params = Record<string, unknown>

export interface QueuedOp {
  id: string
  op: string
  params: Params
  /** Why, in the agent's words: kept as the change log */
  reason: string
  agent: string
  status: 'pending' | 'applied' | 'failed' | 'cancelled'
  queued_at: string
  done_at?: string
  message?: string
}

interface Queue {
  ops: QueuedOp[]
}

const MATCH_TYPES = ['EXACT', 'PHRASE', 'BROAD'] as const
const STRATEGIES = ['MAXIMIZE_CLICKS', 'MAXIMIZE_CONVERSIONS', 'TARGET_CPA', 'MANUAL_CPC'] as const

function text(params: Params, key: string, max: number, where: string): string {
  const value = params[key]
  if (typeof value !== 'string' || !value.trim()) throw new AdsError(`${where}: "${key}" is required (text)`)
  const clean = value.trim()
  if (clean.length > max) throw new AdsError(`${where}: "${key}" is ${clean.length} characters, ${max} at most: "${clean}"`)
  return clean
}

function amount(params: Params, key: string, min: number, max: number, where: string): number {
  const value = Number(params[key])
  if (!Number.isFinite(value)) throw new AdsError(`${where}: "${key}" is required (a number, in the account's currency)`)
  if (value < min || value > max) throw new AdsError(`${where}: "${key}" must be between ${min} and ${max}, got ${value}`)
  return Math.round(value * 100) / 100
}

function keywordText(params: Params, where: string): string {
  const value = text(params, 'text', 80, where).toLowerCase()
  if (/[^\p{L}\p{N}\s'&.+#/-]/u.test(value)) throw new AdsError(`${where}: the keyword "${value}" has a character Google Ads refuses. Give the bare words, and the match type in "match"`)
  if (value.split(/\s+/).length > 10) throw new AdsError(`${where}: a keyword has 10 words at most`)
  return value.replace(/\s+/g, ' ')
}

function match(params: Params, where: string): string {
  const value = String(params.match ?? '').toUpperCase()
  if (!(MATCH_TYPES as readonly string[]).includes(value)) throw new AdsError(`${where}: "match" must be one of ${MATCH_TYPES.join(', ')}`)
  return value
}

function assetLines(params: Params, key: string, max: number, least: number, most: number, where: string, maxPin: number): unknown[] {
  const list = params[key]
  if (!Array.isArray(list) || list.length < least || list.length > most) throw new AdsError(`${where}: "${key}" is a list of ${least} to ${most} lines`)
  const seen = new Set<string>()
  return list.map((entry, i) => {
    const line = typeof entry === 'string' ? { text: entry } : (entry as { text?: unknown; pin?: unknown })
    const value = typeof line?.text === 'string' ? line.text.trim() : ''
    if (!value) throw new AdsError(`${where}: ${key}[${i}] has no text`)
    if (value.length > max) throw new AdsError(`${where}: ${key}[${i}] is ${value.length} characters, ${max} at most: "${value}"`)
    if (/—/.test(value)) throw new AdsError(`${where}: ${key}[${i}] has an em dash, which the company never uses in customer copy`)
    if (seen.has(value.toLowerCase())) throw new AdsError(`${where}: ${key}[${i}] repeats another line: "${value}"`)
    seen.add(value.toLowerCase())
    const pin = (line as { pin?: unknown }).pin
    if (pin === undefined || pin === null) return { text: value }
    if (!Number.isInteger(Number(pin)) || Number(pin) < 1 || Number(pin) > maxPin) throw new AdsError(`${where}: ${key}[${i}] "pin" must be a position from 1 to ${maxPin}`)
    return { text: value, pin: Number(pin) }
  })
}

/** One operation, checked and tidied. Throws AdsError with what to fix. */
export function validateOp(raw: unknown, where: string): { op: string; params: Params; reason: string; approval?: string } {
  if (!raw || typeof raw !== 'object') throw new AdsError(`${where}: not an object`)
  const input = raw as Params
  const op = String(input.op ?? '')
  const reason = typeof input.reason === 'string' ? input.reason.trim().slice(0, 400) : ''
  if (reason.length < 10) throw new AdsError(`${where}: "reason" is required: one sentence with the evidence, it is the change log`)
  const approval = typeof input.approval === 'string' ? input.approval.trim() : undefined
  const adGroup = () => text(input, 'ad_group', 120, where)
  let params: Params

  switch (op) {
    case 'add_negative':
    case 'remove_negative': {
      const level = input.level === 'ad_group' ? 'ad_group' : 'campaign'
      params = { level, text: keywordText(input, where), match: match(input, where), ...(level === 'ad_group' ? { ad_group: adGroup() } : {}) }
      break
    }
    case 'add_keyword':
      params = { ad_group: adGroup(), text: keywordText(input, where), match: match(input, where), ...(input.cpc !== undefined ? { cpc: amount(input, 'cpc', 0.05, ADS_MAX_CPC, where) } : {}) }
      break
    case 'pause_keyword':
    case 'enable_keyword':
    case 'remove_keyword':
      params = { ad_group: adGroup(), text: keywordText(input, where), match: match(input, where) }
      break
    case 'set_keyword_cpc':
      params = { ad_group: adGroup(), text: keywordText(input, where), match: match(input, where), cpc: amount(input, 'cpc', 0.05, ADS_MAX_CPC, where) }
      break
    case 'pause_ad_group':
    case 'enable_ad_group':
      params = { ad_group: adGroup() }
      break
    case 'create_ad_group':
      params = { name: text(input, 'name', 120, where), ...(input.cpc !== undefined ? { cpc: amount(input, 'cpc', 0.05, ADS_MAX_CPC, where) } : {}) }
      break
    case 'set_ad_group_cpc':
      params = { ad_group: adGroup(), cpc: amount(input, 'cpc', 0.05, ADS_MAX_CPC, where) }
      break
    case 'create_rsa': {
      const finalUrl = text(input, 'final_url', 500, where)
      if (!finalUrl.startsWith(SITE_PREFIX)) throw new AdsError(`${where}: "final_url" must start with ${SITE_PREFIX}`)
      params = {
        ad_group: adGroup(),
        final_url: finalUrl,
        headlines: assetLines(input, 'headlines', 30, 3, 15, where, 3),
        descriptions: assetLines(input, 'descriptions', 90, 2, 4, where, 2),
        ...(input.path1 ? { path1: text(input, 'path1', 15, where) } : {}),
        ...(input.path2 ? { path2: text(input, 'path2', 15, where) } : {}),
      }
      break
    }
    case 'pause_ad':
    case 'enable_ad':
    case 'remove_ad': {
      const adId = String(input.ad_id ?? '')
      if (!/^\d{5,20}$/.test(adId)) throw new AdsError(`${where}: "ad_id" is the ad's number, as \`ads creatives\` shows it`)
      params = { ad_id: adId }
      break
    }
    case 'set_budget':
      params = { amount: amount(input, 'amount', 1, ADS_MAX_DAILY_BUDGET, where) }
      break
    case 'set_max_cpc':
      params = { amount: amount(input, 'amount', 0.2, ADS_MAX_CPC, where) }
      break
    case 'set_bidding': {
      const strategy = String(input.strategy ?? '').toUpperCase()
      if (!(STRATEGIES as readonly string[]).includes(strategy)) throw new AdsError(`${where}: "strategy" must be one of ${STRATEGIES.join(', ')}`)
      params = { strategy }
      if (strategy === 'TARGET_CPA') params.target_cpa = amount(input, 'target_cpa', 5, 60, where)
      if (strategy === 'MAXIMIZE_CLICKS') params.max_cpc = amount(input, 'max_cpc', 0.2, ADS_MAX_CPC, where)
      break
    }
    case 'pause_campaign':
    case 'enable_campaign':
      params = {}
      break
    case 'query': {
      const name = text(input, 'name', 40, where)
      if (!/^[a-z0-9_]+$/.test(name)) throw new AdsError(`${where}: "name" is lower-case letters, digits and underscores`)
      const query = text(input, 'query', 3000, where).replace(/\s+/g, ' ')
      if (!/^select\s/i.test(query) || /;/.test(query)) throw new AdsError(`${where}: "query" is one GAQL SELECT statement`)
      params = { name, query }
      break
    }
    default:
      throw new AdsError(`${where}: unknown op "${op}". Ops: ${OP_NAMES.join(', ')}`)
  }
  return { op, params, reason, approval }
}

export const OP_NAMES = [
  'add_negative', 'remove_negative', 'add_keyword', 'pause_keyword', 'enable_keyword', 'remove_keyword', 'set_keyword_cpc',
  'create_ad_group', 'pause_ad_group', 'enable_ad_group', 'set_ad_group_cpc', 'create_rsa', 'pause_ad', 'enable_ad', 'remove_ad',
  'set_budget', 'set_max_cpc', 'set_bidding', 'pause_campaign', 'enable_campaign', 'query',
]

async function approvedBy(id: string | undefined, where: string, what: string): Promise<void> {
  if (!id) throw new AdsError(`${where}: ${what} needs the owner's approval. Post an approval, and once the brief shows it approved, queue this again with "approval": "<its id>"`)
  const item = await getItem(id).catch(() => null)
  if (!item || item.type !== 'approval') throw new AdsError(`${where}: "${id}" is not an approval`)
  if (item.status !== 'approved') throw new AdsError(`${where}: the approval "${item.title}" is ${item.status}, not approved`)
}

/** Queue changes for the script's next run (within the hour). Returns what it says back. */
export async function queueOps(input: unknown, agent: string): Promise<string> {
  const list = Array.isArray(input) ? input : [input]
  if (list.length === 0) throw new AdsError('nothing to queue')
  if (list.length > 40) throw new AdsError('40 operations at most in one file: the script applies 40 a run')
  const checked = list.map((raw, i) => validateOp(raw, `op ${i + 1}`))

  const [queue, snapshot] = await Promise.all([readDoc<Queue>(QUEUE_KEY), readDoc<Snapshot>(SNAPSHOT_KEY)])
  const ops = queue?.ops ?? []
  const pending = ops.filter((o) => o.status === 'pending')
  if (pending.length + checked.length > 60) throw new AdsError(`${pending.length} operations are already waiting for the script: wait for its next run (it runs every hour)`)

  for (let i = 0; i < checked.length; i++) {
    const { op, params, approval } = checked[i]
    const where = `op ${i + 1}`
    if (op === 'set_budget') {
      // Only an increase is the owner's call; the ceiling is the script's
      const current = snapshot ? micros(first(snapshot, 'campaign')?.['campaign_budget.amount_micros']) : null
      if (current === null || (params.amount as number) > current) {
        await approvedBy(approval, where, `raising the daily budget${current === null ? '' : ` above ${current}`}`)
      }
    }
    if (op === 'enable_campaign') {
      // The agent may switch back on what it switched off itself. Any other start is the owner's,
      // and he does it himself in Google Ads: no approval opens this door.
      const lastSwitch = [...ops].reverse().find((o) => o.status === 'applied' && (o.op === 'pause_campaign' || o.op === 'enable_campaign'))
      if (lastSwitch?.op !== 'pause_campaign') {
        throw new AdsError(`${where}: you can only switch the campaign back on after pausing it yourself. The owner switches it on himself, in Google Ads: tell him in your report that it is ready`)
      }
    }
  }

  const now = new Date().toISOString()
  const queued: QueuedOp[] = checked.map(({ op, params, reason }) => ({
    id: Math.random().toString(36).slice(2, 10),
    op,
    params,
    reason,
    agent,
    status: 'pending',
    queued_at: now,
  }))
  // The log keeps the last 400 operations
  await writeDoc(QUEUE_KEY, { ops: [...ops, ...queued].slice(-400) })

  const age = snapshot ? Math.round((Date.now() - new Date(snapshot.receivedAt).getTime()) / 60_000) : null
  return (
    queued.map((o) => `queued ${o.id}: ${describeOp(o)}`).join('\n') +
    `\n\nThe script applies them at its next run (every hour${age === null ? '; it has never reported yet' : `; its last report is ${age} min old`}). ` +
    'Read the outcome with `ads queue`; a change is done only when it says applied.'
  )
}

export async function cancelOp(id: string): Promise<string> {
  const queue = await readDoc<Queue>(QUEUE_KEY)
  const op = queue?.ops.find((o) => o.id === id)
  if (!queue || !op) throw new AdsError(`no operation "${id}"`)
  if (op.status !== 'pending') throw new AdsError(`operation ${id} is already ${op.status}`)
  op.status = 'cancelled'
  op.done_at = new Date().toISOString()
  await writeDoc(QUEUE_KEY, queue)
  return `cancelled ${id}: ${describeOp(op)}`
}

function describeOp(o: Pick<QueuedOp, 'op' | 'params'>): string {
  const p = o.params
  const kw = () => `${p.match === 'EXACT' ? `[${p.text}]` : p.match === 'PHRASE' ? `"${p.text}"` : p.text}`
  switch (o.op) {
    case 'add_negative':
    case 'remove_negative':
      return `${o.op} ${kw()} on ${p.level === 'ad_group' ? `ad group "${p.ad_group}"` : 'the campaign'}`
    case 'add_keyword':
    case 'pause_keyword':
    case 'enable_keyword':
    case 'remove_keyword':
      return `${o.op} ${kw()} in "${p.ad_group}"${p.cpc ? ` at ${p.cpc}` : ''}`
    case 'set_keyword_cpc':
      return `set_keyword_cpc ${kw()} in "${p.ad_group}" to ${p.cpc}`
    case 'create_ad_group':
      return `create_ad_group "${p.name}"`
    case 'pause_ad_group':
    case 'enable_ad_group':
      return `${o.op} "${p.ad_group}"`
    case 'set_ad_group_cpc':
      return `set_ad_group_cpc "${p.ad_group}" to ${p.cpc}`
    case 'create_rsa':
      return `create_rsa in "${p.ad_group}" → ${p.final_url} (${(p.headlines as unknown[]).length} headlines, ${(p.descriptions as unknown[]).length} descriptions)`
    case 'pause_ad':
    case 'enable_ad':
    case 'remove_ad':
      return `${o.op} ${p.ad_id}`
    case 'set_budget':
      return `set_budget ${p.amount} a day`
    case 'set_max_cpc':
      return `set_max_cpc ${p.amount}`
    case 'set_bidding':
      return `set_bidding ${p.strategy}${p.target_cpa ? ` target CPA ${p.target_cpa}` : ''}${p.max_cpc ? ` max CPC ${p.max_cpc}` : ''}`
    case 'query':
      return `query "${p.name}"`
    default:
      return o.op
  }
}

// ── The two halves of a script run ─────────────────────────────────────────

/** What the script should do now: the queries to run and the changes to apply */
export async function bridgePlan() {
  const queue = await readDoc<Queue>(QUEUE_KEY)
  const pending = (queue?.ops ?? []).filter((o) => o.status === 'pending').slice(0, 40)
  return {
    campaign: ADS_CAMPAIGN,
    maxDailyBudget: ADS_MAX_DAILY_BUDGET,
    maxCpc: ADS_MAX_CPC,
    queries: buildQueries(new Date()),
    ops: pending.map((o) => ({ id: o.id, op: o.op, params: o.params })),
  }
}

function asResult(value: unknown): QueryResult | null {
  if (!value || typeof value !== 'object') return null
  const v = value as { fields?: unknown; rows?: unknown; error?: unknown; truncated?: unknown }
  if (typeof v.error === 'string' && v.error) return { fields: [], rows: [], error: v.error.slice(0, 600) }
  if (!Array.isArray(v.fields) || !Array.isArray(v.rows)) return null
  return { fields: v.fields.map(String), rows: v.rows.filter(Array.isArray) as Cell[][], ...(v.truncated ? { truncated: true } : {}) }
}

/** Store what the script read and what it applied. Returns a short receipt. */
export async function receiveBridgeReport(body: unknown): Promise<{ tables: number; applied: number }> {
  if (!body || typeof body !== 'object') throw new AdsError('the report is not an object')
  const report = body as {
    ranAt?: unknown
    scriptVersion?: unknown
    maxDailyBudget?: unknown
    account?: unknown
    results?: unknown
    applied?: unknown
  }
  const now = new Date().toISOString()
  const [previous, queue] = await Promise.all([readDoc<Snapshot>(SNAPSHOT_KEY), readDoc<Queue>(QUEUE_KEY)])

  const results: Record<string, QueryResult> = {}
  for (const [name, value] of Object.entries((report.results ?? {}) as Record<string, unknown>)) {
    const result = asResult(value)
    if (result && /^[a-z0-9_]+$/.test(name)) results[name] = result
  }

  // Outcome of each queued operation; a custom query brings its rows along
  const custom: Record<string, CustomResult> = { ...(previous?.custom ?? {}) }
  let applied = 0
  const ops = queue?.ops ?? []
  for (const entry of Array.isArray(report.applied) ? report.applied : []) {
    const outcome = entry as { id?: unknown; ok?: unknown; message?: unknown; result?: unknown }
    const op = ops.find((o) => o.id === outcome.id && o.status === 'pending')
    if (!op) continue
    op.status = outcome.ok ? 'applied' : 'failed'
    op.done_at = now
    op.message = typeof outcome.message === 'string' ? outcome.message.slice(0, 500) : undefined
    applied += 1
    if (op.op === 'query' && outcome.ok) {
      const result = asResult(outcome.result)
      if (result) custom[String(op.params.name)] = { ...result, query: String(op.params.query), ranAt: now }
    }
  }
  const keptCustom = Object.fromEntries(Object.entries(custom).sort((a, b) => b[1].ranAt.localeCompare(a[1].ranAt)).slice(0, 12))

  const account = (report.account ?? {}) as Record<string, unknown>
  const snapshot: Snapshot = {
    receivedAt: now,
    ranAt: typeof report.ranAt === 'string' ? report.ranAt : undefined,
    scriptVersion: typeof report.scriptVersion === 'string' ? report.scriptVersion : undefined,
    maxDailyBudget: Number.isFinite(Number(report.maxDailyBudget)) ? Number(report.maxDailyBudget) : undefined,
    account: {
      id: typeof account.id === 'string' ? account.id : undefined,
      name: typeof account.name === 'string' ? account.name : undefined,
      currency: typeof account.currency === 'string' ? account.currency : undefined,
      timeZone: typeof account.timeZone === 'string' ? account.timeZone : undefined,
    },
    results,
    custom: keptCustom,
  }
  await writeDoc(SNAPSHOT_KEY, snapshot)
  if (applied > 0) await writeDoc(QUEUE_KEY, { ops })
  return { tables: Object.keys(results).length, applied }
}

// ── Reading the snapshot ───────────────────────────────────────────────────

type Rec = Record<string, Cell>

function rowsOf(snapshot: Snapshot, name: string): Rec[] {
  const result = snapshot.results[name]
  if (!result || result.error) return []
  return result.rows.map((row) => Object.fromEntries(result.fields.map((field, i) => [field, row[i]])))
}

function first(snapshot: Snapshot, name: string): Rec | undefined {
  return rowsOf(snapshot, name)[0]
}

const num = (value: Cell): number => {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}
function micros(value: Cell): number | null {
  if (value === null || value === undefined || value === '') return null
  const n = Number(value)
  return Number.isFinite(n) ? n / 1_000_000 : null
}
const str = (value: Cell): string => (value === null || value === undefined ? '' : String(value))

interface Totals {
  impressions: number
  clicks: number
  cost: number
  conversions: number
  value: number
}
const ZERO: Totals = { impressions: 0, clicks: 0, cost: 0, conversions: 0, value: 0 }

function add(a: Totals, row: Rec): Totals {
  return {
    impressions: a.impressions + num(row['metrics.impressions']),
    clicks: a.clicks + num(row['metrics.clicks']),
    cost: a.cost + num(row['metrics.cost_micros']) / 1_000_000,
    conversions: a.conversions + num(row['metrics.conversions']),
    value: a.value + num(row['metrics.conversions_value']),
  }
}

function sum(rows: Rec[]): Totals {
  return rows.reduce(add, ZERO)
}

/** Rows whose segments.date falls in the `days` days ending `endOffset` days ago (0 = today) */
function inWindow(rows: Rec[], now: Date, days: number, endOffset = 0): Rec[] {
  const end = day(new Date(now.getTime() - endOffset * DAY_MS))
  const start = day(new Date(now.getTime() - (endOffset + days - 1) * DAY_MS))
  return rows.filter((row) => {
    const date = str(row['segments.date'])
    return date >= start && date <= end
  })
}

const money = (value: number | null, currency: string) => (value === null ? '—' : `${value.toFixed(2)} ${currency}`)
const pct = (part: number, whole: number) => (whole > 0 ? `${((part / whole) * 100).toFixed(1)}%` : '—')
const share = (value: Cell) => (value === null || value === undefined || value === '' ? '—' : `${(num(value) * 100).toFixed(0)}%`)
const per = (cost: number, count: number, currency: string) => (count > 0 ? money(cost / count, currency) : '—')

function table(headers: string[], rows: (string | number)[][], rightFrom = 1): string[] {
  if (rows.length === 0) return ['(nothing)', '']
  return [
    `| ${headers.join(' | ')} |`,
    `|${headers.map((_, i) => (i >= rightFrom ? '---:' : '---')).join('|')}|`,
    ...rows.map((row) => `| ${row.map((cell) => String(cell).replace(/\|/g, '/')).join(' | ')} |`),
    '',
  ]
}

function flagValue(args: string[], name: string, fallback: number, max: number): number {
  const i = args.indexOf(`--${name}`)
  const n = i >= 0 ? Number(args[i + 1]) : fallback
  return Number.isFinite(n) && n >= 1 ? Math.min(Math.round(n), max) : fallback
}

const kwLabel = (textValue: Cell, matchType: Cell) => {
  const t = str(textValue)
  const m = str(matchType)
  return m === 'EXACT' ? `[${t}]` : m === 'PHRASE' ? `"${t}"` : t
}

// ── The site's side: what the clicks did once on the site ──────────────────

interface PaidRow {
  session_id: string
  status: 'partial' | 'completed' | 'paid'
  current_step: number
  email: string | null
  stripe_session_id: string | null
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  utm_content: string | null
  utm_term: string | null
  referrer: string | null
  landing_page: string | null
  quiz: string | null
  created_at: string
}

interface SiteCounts {
  opens: number
  starts: number
  emails: number
  checkouts: number
  paid: number
}

function counts(rows: PaidRow[]): SiteCounts {
  return {
    opens: rows.length,
    starts: rows.filter((r) => r.current_step >= 1 || r.status !== 'partial').length,
    emails: rows.filter((r) => Boolean(r.email) || r.status !== 'partial').length,
    checkouts: rows.filter((r) => Boolean(r.stripe_session_id) || r.status === 'paid').length,
    paid: rows.filter((r) => r.status === 'paid').length,
  }
}

/** A quiz opened by a Google Ads click: tagged by the campaign's URL suffix, or by the click ID alone */
function isGoogleAds(row: PaidRow): boolean {
  const source = (row.utm_source ?? '').toLowerCase()
  const medium = (row.utm_medium ?? '').toLowerCase()
  return (source === 'google' || source === 'adwords') && ['cpc', 'ppc', 'ads', 'paidsearch', 'paid'].includes(medium)
}

/** Every quiz opened from a Google Ads click in the last `days` days, the owner's tests left out */
async function paidRows(days: number): Promise<{ rows: PaidRow[]; tests: number; stripeError: string | null }> {
  const since = new Date(Date.now() - days * DAY_MS)
  const supabase = createServerClient()
  const all: PaidRow[] = []
  const PAGE = 1000
  for (let from = 0; from < 30_000; from += PAGE) {
    const { data, error } = await supabase
      .from('submissions')
      .select('session_id, status, current_step, email, stripe_session_id, utm_source, utm_medium, utm_campaign, utm_content, utm_term, referrer, landing_page, quiz, created_at')
      .gte('created_at', since.toISOString())
      .order('created_at', { ascending: false })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`Supabase: ${error.message}`)
    const page = (data ?? []) as unknown as PaidRow[]
    all.push(...page)
    if (page.length < PAGE) break
  }
  const [stripe, testEmails] = await Promise.all([fetchSessions(since), loadTestEmails()])
  const tests = findTests(all, { emails: testEmails, freeSessions: freeSessionIds(stripe.sessions) })
  const ads = all.filter(isGoogleAds)
  return { rows: ads.filter((r) => !tests.has(r.session_id)), tests: ads.filter((r) => tests.has(r.session_id)).length, stripeError: stripe.error }
}

const siteCells = (c: SiteCounts) => [c.opens, c.starts, c.emails, c.checkouts, c.paid]
const SITE_HEADERS = ['Quiz opens', 'Starts', 'Emails', 'Checkouts', 'Paid orders']

// ── Views ──────────────────────────────────────────────────────────────────

const VIEWS = ['(none): the overview', 'keywords', 'terms', 'negatives', 'creatives', 'conversions', 'segments', 'funnel', 'changes', 'queue', 'raw <table>', 'cancel <op id>']

async function load(): Promise<Snapshot> {
  const snapshot = await readDoc<Snapshot>(SNAPSHOT_KEY)
  if (!snapshot) {
    throw new AdsError(
      'The Google Ads bridge has never reported. The script (scripts/system/google-ads-bridge.js) has to be installed and scheduled hourly in the Google Ads account by the owner. ' +
        'Until then nothing of the account can be read: say so in your report and stop there.',
    )
  }
  return snapshot
}

function freshness(snapshot: Snapshot): string[] {
  const minutes = Math.round((Date.now() - new Date(snapshot.receivedAt).getTime()) / 60_000)
  const age = minutes < 90 ? `${minutes} min` : `${(minutes / 60).toFixed(1)} h`
  const out = [
    `Read from Google Ads by the bridge script ${age} ago (${snapshot.receivedAt.slice(0, 16).replace('T', ' ')} UTC), account ${snapshot.account?.name ?? '?'}, ` +
      `currency ${snapshot.account?.currency ?? '?'}, time zone ${snapshot.account?.timeZone ?? '?'}. Only the campaign "${ADS_CAMPAIGN}" is read. ` +
      'Google reports with a delay of a few hours, and conversions can arrive days after the click.',
  ]
  if (minutes > 180) out.push(`\n**The bridge is late: it should report every hour and its last report is ${age} old. Figures below are stale; say so, and raise it if it lasts.**`)
  const errors = Object.entries(snapshot.results).filter(([, r]) => r.error)
  if (errors.length) {
    out.push(`\n**${errors.length} table(s) could not be read by the script:** ${errors.map(([name, r]) => `${name} (${r.error})`).join('; ')}`)
  }
  out.push('')
  return out
}

function settingsLines(snapshot: Snapshot, currency: string): string[] {
  const c = first(snapshot, 'campaign')
  if (!c) return [`**The campaign "${ADS_CAMPAIGN}" was not found in the account.**`, '']
  const status = first(snapshot, 'campaign_status')
  const aiMax = first(snapshot, 'campaign_ai_max')
  const customer = first(snapshot, 'customer')
  const strategy = str(c['campaign.bidding_strategy_type'])
  const limits = [
    micros(c['campaign.target_spend.cpc_bid_ceiling_micros']) !== null ? `max CPC limit ${money(micros(c['campaign.target_spend.cpc_bid_ceiling_micros']), currency)}` : null,
    micros(c['campaign.maximize_conversions.target_cpa_micros']) ? `target CPA ${money(micros(c['campaign.maximize_conversions.target_cpa_micros']), currency)}` : null,
    micros(c['campaign.target_cpa.target_cpa_micros']) ? `target CPA ${money(micros(c['campaign.target_cpa.target_cpa_micros']), currency)}` : null,
  ].filter(Boolean)
  const yes = (v: Cell) => (v === true || v === 'true' ? 'on' : 'off')
  return [
    `- **Status:** ${str(c['campaign.status'])}${status ? `, ${str(status['campaign.primary_status'])}${Array.isArray(status['campaign.primary_status_reasons']) && (status['campaign.primary_status_reasons'] as unknown[]).length ? ` (${(status['campaign.primary_status_reasons'] as unknown[]).join(', ')})` : ''}` : ''}`,
    `- **Budget:** ${money(micros(c['campaign_budget.amount_micros']), currency)} a day (ceiling written in the script: ${snapshot.maxDailyBudget ?? ADS_MAX_DAILY_BUDGET} ${currency}; Google may spend up to twice the daily budget on one day)`,
    `- **Bidding:** ${strategy === 'TARGET_SPEND' ? 'TARGET_SPEND (Maximize clicks)' : strategy}${limits.length ? `, ${limits.join(', ')}` : strategy === 'TARGET_SPEND' ? ', no max CPC limit' : ''}`,
    `- **Networks:** Google Search ${yes(c['campaign.network_settings.target_google_search'])}, search partners ${yes(c['campaign.network_settings.target_search_network'])}, Display ${yes(c['campaign.network_settings.target_content_network'])}`,
    `- **Location option:** ${str(c['campaign.geo_target_type_setting.positive_geo_target_type']) || '?'} (PRESENCE = people in the US; PRESENCE_OR_INTEREST also reaches people abroad who show interest in the US)`,
    `- **AI Max:** ${aiMax ? yes(aiMax['campaign.ai_max_setting.enable_ai_max']) : 'not read'}`,
    `- **URL suffix:** ${str(c['campaign.final_url_suffix']) || '(none)'}; auto-tagging ${customer ? yes(customer['customer.auto_tagging_enabled']) : '?'}`,
    '',
  ]
}

async function overview(snapshot: Snapshot, args: string[]): Promise<string[]> {
  const now = new Date()
  const currency = snapshot.account?.currency ?? ''
  const daily = rowsOf(snapshot, 'campaign_daily')
  const site = await paidRows(60)
  const siteIn = (days: number, endOffset = 0) => {
    const end = now.getTime() - endOffset * DAY_MS
    // Same calendar days as the Google figures: whole UTC days, today included
    const startDay = day(new Date(end - (days - 1) * DAY_MS))
    const endDay = day(new Date(end))
    return site.rows.filter((r) => r.created_at.slice(0, 10) >= startDay && r.created_at.slice(0, 10) <= endDay)
  }

  const out: string[] = ['# Google Ads: the campaign', '', ...freshness(snapshot), '## Settings', '', ...settingsLines(snapshot, currency)]

  out.push('## Results', '')
  out.push(
    `Google's columns come from the account, in ${currency}. The last five columns come from the site's own database (quizzes opened by a Google Ads click, the owner's tests left out): ` +
      '**paid orders there are the truth**, Google\'s "Conv." is what its tag attributed. The target is a cost per paid order under $27: the account is in ' +
      `${currency}, so convert with the day's rate before you compare.`,
  )
  out.push('')
  const periods: [string, number, number][] = [
    ['Today (partial)', 1, 0],
    ['Yesterday', 1, 1],
    ['Last 7 days', 7, 0],
    ['7 days before', 7, 7],
    ['Last 30 days', 30, 0],
    ['Last 60 days', 60, 0],
  ]
  out.push(
    ...table(
      ['Period', 'Impr.', 'Clicks', 'CTR', 'Avg CPC', 'Cost', 'Conv. (Google)', ...SITE_HEADERS, 'Cost / paid order'],
      periods.map(([label, days, offset]) => {
        const t = sum(inWindow(daily, now, days, offset))
        const s = counts(siteIn(days, offset))
        return [label, t.impressions, t.clicks, pct(t.clicks, t.impressions), per(t.cost, t.clicks, currency), money(t.cost, currency), t.conversions.toFixed(1), ...siteCells(s), per(t.cost, s.paid, currency)]
      }),
    ),
  )
  if (site.tests) out.push(`${site.tests} quiz open(s) tagged Google Ads were the owner's tests and are left out.`, '')
  if (site.stripeError) out.push(`**Stripe could not be read (${site.stripeError}): $0 test orders may be counted as paid.**`, '')

  const days = flagValue(args, 'days', 14, 60)
  out.push(`## Day by day, last ${days} days`, '')
  const byDay = new Map(daily.map((row) => [str(row['segments.date']), row]))
  const dayRows: (string | number)[][] = []
  for (let i = days - 1; i >= 0; i--) {
    const date = day(new Date(now.getTime() - i * DAY_MS))
    const row = byDay.get(date)
    const s = counts(site.rows.filter((r) => r.created_at.slice(0, 10) === date))
    if (!row && s.opens === 0) continue
    const t = row ? add(ZERO, row) : ZERO
    dayRows.push([
      date, t.impressions, t.clicks, per(t.cost, t.clicks, currency), money(t.cost, currency), t.conversions.toFixed(1),
      row ? share(row['metrics.search_impression_share']) : '—', row ? share(row['metrics.search_budget_lost_impression_share']) : '—', row ? share(row['metrics.search_rank_lost_impression_share']) : '—',
      ...siteCells(s),
    ])
  }
  out.push(...table(['Day', 'Impr.', 'Clicks', 'Avg CPC', 'Cost', 'Conv.', 'Impr. share', 'Lost (budget)', 'Lost (rank)', ...SITE_HEADERS], dayRows))
  if (dayRows.length === 0) out.push('No impression and no quiz open in the window: the campaign did not run.', '')

  out.push('## Ad groups, last 30 days', '')
  const groupDaily = inWindow(rowsOf(snapshot, 'ad_group_daily'), now, 30)
  const site30 = siteIn(30)
  out.push(
    ...table(
      ['Ad group', 'Status', 'Impr.', 'Clicks', 'CTR', 'Avg CPC', 'Cost', 'Conv.', ...SITE_HEADERS],
      rowsOf(snapshot, 'ad_groups').map((g) => {
        const id = str(g['ad_group.id'])
        const t = sum(groupDaily.filter((row) => str(row['ad_group.id']) === id))
        const s = counts(site30.filter((r) => r.utm_content === id))
        return [str(g['ad_group.name']), str(g['ad_group.status']), t.impressions, t.clicks, pct(t.clicks, t.impressions), per(t.cost, t.clicks, currency), money(t.cost, currency), t.conversions.toFixed(1), ...siteCells(s)]
      }),
     2,
    ),
  )
  out.push('The site knows the ad group of a click when the URL suffix carries `utm_content={adgroupid}`.', '')

  const queue = await readDoc<Queue>(QUEUE_KEY)
  const pending = (queue?.ops ?? []).filter((o) => o.status === 'pending')
  const failed = (queue?.ops ?? []).filter((o) => o.status === 'failed' && o.done_at && Date.now() - new Date(o.done_at).getTime() < 3 * DAY_MS)
  out.push('## Your changes', '')
  out.push(`${pending.length} waiting for the script's next run, ${failed.length} failed in the last 3 days. \`ads queue\` lists them with the reason of each failure.`, '')
  out.push(`Other views: \`ads keywords\`, \`ads terms\`, \`ads negatives\`, \`ads creatives\`, \`ads conversions\`, \`ads segments\`, \`ads funnel\`, \`ads changes\`, \`ads queue\`, \`ads raw <table>\`.`)
  return out
}

function keywordsView(snapshot: Snapshot, args: string[], site: PaidRow[]): string[] {
  const now = new Date()
  const days = flagValue(args, 'days', 30, 60)
  const currency = snapshot.account?.currency ?? ''
  const daily = inWindow(rowsOf(snapshot, 'keyword_daily'), now, days)
  const quality = new Map(rowsOf(snapshot, 'keyword_quality').map((q) => [`${str(q['ad_group.id'])}:${str(q['ad_group_criterion.criterion_id'])}`, q]))
  const since = day(new Date(now.getTime() - (days - 1) * DAY_MS))
  const siteRows = site.filter((r) => r.created_at.slice(0, 10) >= since)

  const rows = rowsOf(snapshot, 'keywords')
    .filter((k) => k['ad_group_criterion.negative'] !== true && k['ad_group_criterion.negative'] !== 'true')
    .map((k) => {
      const key = `${str(k['ad_group.id'])}:${str(k['ad_group_criterion.criterion_id'])}`
      const t = sum(daily.filter((row) => `${str(row['ad_group.id'])}:${str(row['ad_group_criterion.criterion_id'])}` === key))
      const q = quality.get(key)
      const keyword = str(k['ad_group_criterion.keyword.text']).toLowerCase()
      const s = counts(siteRows.filter((r) => r.utm_content === str(k['ad_group.id']) && (r.utm_term ?? '').toLowerCase() === keyword))
      return { k, t, q, s }
    })
    .sort((a, b) => b.t.cost - a.t.cost || b.t.impressions - a.t.impressions)

  // A keyword's own bid only counts under Manual CPC; otherwise Google sets the bid, under the campaign's limit
  const manualBids = str(first(snapshot, 'campaign')?.['campaign.bidding_strategy_type']) === 'MANUAL_CPC'
  const out = [`# Google Ads: keywords, last ${days} days`, '', ...freshness(snapshot)]
  out.push(
    'Quality Score is a diagnosis, shown only when a keyword has enough exact-match impressions. The site columns count quizzes whose `utm_term` is the keyword ' +
      '(both match types of the same words share them: the site cannot tell them apart).',
    '',
  )
  out.push(
    ...table(
      ['Keyword', 'Ad group', 'Status', 'QS', 'Max CPC', 'First page', 'Impr.', 'Clicks', 'CTR', 'Avg CPC', 'Cost', 'Conv.', 'Starts (site)', 'Paid (site)'],
      rows.map(({ k, t, q, s }) => [
        kwLabel(k['ad_group_criterion.keyword.text'], k['ad_group_criterion.keyword.match_type']),
        str(k['ad_group.name']),
        str(k['ad_group_criterion.status']) + (str(k['ad_group_criterion.approval_status']) && str(k['ad_group_criterion.approval_status']) !== 'APPROVED' ? ` (${str(k['ad_group_criterion.approval_status'])})` : ''),
        q && q['ad_group_criterion.quality_info.quality_score'] ? str(q['ad_group_criterion.quality_info.quality_score']) : '—',
        manualBids ? money(micros(k['ad_group_criterion.cpc_bid_micros']) ?? micros(k['ad_group_criterion.effective_cpc_bid_micros']), currency) : 'auto',
        q ? money(micros(q['ad_group_criterion.position_estimates.first_page_cpc_micros']), currency) : '—',
        t.impressions, t.clicks, pct(t.clicks, t.impressions), per(t.cost, t.clicks, currency), money(t.cost, currency), t.conversions.toFixed(1), s.starts, s.paid,
      ]),
      2,
    ),
  )
  const low = rows.filter(({ q }) => q && num(q['ad_group_criterion.quality_info.quality_score']) > 0 && num(q['ad_group_criterion.quality_info.quality_score']) <= 4)
  if (low.length) {
    out.push('## Quality Score 4 or less: which part is weak', '')
    out.push(
      ...table(
        ['Keyword', 'QS', 'Expected CTR', 'Ad relevance', 'Landing page'],
        low.map(({ k, q }) => [
          kwLabel(k['ad_group_criterion.keyword.text'], k['ad_group_criterion.keyword.match_type']),
          str(q?.['ad_group_criterion.quality_info.quality_score']),
          str(q?.['ad_group_criterion.quality_info.search_predicted_ctr']),
          str(q?.['ad_group_criterion.quality_info.creative_quality_score']),
          str(q?.['ad_group_criterion.quality_info.post_click_quality_score']),
        ]),
      ),
    )
  }
  return out
}

function termsView(snapshot: Snapshot, args: string[]): string[] {
  const now = new Date()
  const days = flagValue(args, 'days', 30, 30) <= 7 ? 7 : 30
  const currency = snapshot.account?.currency ?? ''
  const terms = rowsOf(snapshot, `search_terms_${days}d`)
  const campaign = sum(inWindow(rowsOf(snapshot, 'campaign_daily'), now, days))
  const visible = sum(terms)

  const out = [`# Google Ads: search terms, last ${days} days`, '', ...freshness(snapshot)]
  out.push(
    `What people typed. Google shows only part of it: ${visible.clicks} of the campaign's ${campaign.clicks} clicks and ${money(visible.cost, currency)} of ${money(campaign.cost, currency)} are in named terms; ` +
      'the rest is hidden and cannot be read by anyone. "Added" means the term is already a keyword, "Excluded" that it is already a negative.',
    '',
  )
  // The same term can come through several keywords: one line per term and ad group
  const merged = new Map<string, { term: string; group: string; status: string; via: Set<string>; t: Totals }>()
  for (const row of terms) {
    const key = `${str(row['search_term_view.search_term'])}|${str(row['ad_group.id'])}`
    const entry = merged.get(key) ?? { term: str(row['search_term_view.search_term']), group: str(row['ad_group.name']), status: str(row['search_term_view.status']), via: new Set<string>(), t: ZERO }
    entry.t = add(entry.t, row)
    if (row['segments.keyword.info.text']) entry.via.add(kwLabel(row['segments.keyword.info.text'], row['segments.keyword.info.match_type']))
    merged.set(key, entry)
  }
  const list = Array.from(merged.values()).sort((a, b) => b.t.cost - a.t.cost || b.t.clicks - a.t.clicks || b.t.impressions - a.t.impressions)
  const limit = flagValue(args, 'limit', 150, 1200)
  out.push(
    ...table(
      ['Search term', 'Ad group', 'Matched by', 'State', 'Impr.', 'Clicks', 'Avg CPC', 'Cost', 'Conv.'],
      list.slice(0, limit).map((e) => [e.term, e.group, Array.from(e.via).join(', ') || '—', e.status, e.t.impressions, e.t.clicks, per(e.t.cost, e.t.clicks, currency), money(e.t.cost, currency), e.t.conversions.toFixed(1)]),
      4,
    ),
  )
  if (list.length > limit) out.push(`${list.length - limit} more terms with less cost: \`ads terms --days ${days} --limit ${list.length}\`.`, '')

  // Words and pairs of words across all terms: where the money goes when no single term stands out
  const grams = new Map<string, Totals & { terms: number }>()
  for (const e of list) {
    const words = e.term.toLowerCase().split(/\s+/).filter(Boolean)
    const found = new Set<string>([...words, ...words.slice(0, -1).map((w, i) => `${w} ${words[i + 1]}`)])
    for (const gram of found) {
      const g = grams.get(gram) ?? { ...ZERO, terms: 0 }
      grams.set(gram, { impressions: g.impressions + e.t.impressions, clicks: g.clicks + e.t.clicks, cost: g.cost + e.t.cost, conversions: g.conversions + e.t.conversions, value: g.value + e.t.value, terms: g.terms + 1 })
    }
  }
  const STOP = new Set(['a', 'an', 'the', 'to', 'for', 'of', 'in', 'on', 'my', 'your', 'and', 'is', 'do', 'you', 'i', 'it', 'at', 'with'])
  const topGrams = Array.from(grams.entries())
    .filter(([gram, g]) => !STOP.has(gram) && (g.clicks >= 2 || g.impressions >= 15))
    .sort((a, b) => b[1].cost - a[1].cost || b[1].impressions - a[1].impressions)
    .slice(0, 50)
  out.push('## Words and pairs of words (2 clicks or 15 impressions at least)', '')
  out.push(
    ...table(
      ['Word or pair', 'In terms', 'Impr.', 'Clicks', 'CTR', 'Cost', 'Conv.'],
      topGrams.map(([gram, g]) => [gram, g.terms, g.impressions, g.clicks, pct(g.clicks, g.impressions), money(g.cost, currency), g.conversions.toFixed(1)]),
    ),
  )
  return out
}

/** Does a negative stop this keyword from ever showing? (Negatives match the words as written: no close variants.) */
function blocks(negative: { text: string; match: string }, keyword: string): boolean {
  const neg = negative.text.toLowerCase().split(/\s+/).filter(Boolean)
  const words = keyword.toLowerCase().split(/\s+/).filter(Boolean)
  if (neg.length === 0) return false
  if (negative.match === 'EXACT') return neg.join(' ') === words.join(' ')
  if (negative.match === 'PHRASE') return ` ${words.join(' ')} `.includes(` ${neg.join(' ')} `)
  return neg.every((w) => words.includes(w))
}

function negativesView(snapshot: Snapshot): string[] {
  const campaignNegatives = rowsOf(snapshot, 'campaign_negatives').map((n) => ({ text: str(n['campaign_criterion.keyword.text']), match: str(n['campaign_criterion.keyword.match_type']), group: '' }))
  const keywords = rowsOf(snapshot, 'keywords')
  const isNegative = (k: Rec) => k['ad_group_criterion.negative'] === true || k['ad_group_criterion.negative'] === 'true'
  const groupNegatives = keywords.filter(isNegative).map((n) => ({ text: str(n['ad_group_criterion.keyword.text']), match: str(n['ad_group_criterion.keyword.match_type']), group: str(n['ad_group.name']) }))
  const positives = keywords.filter((k) => !isNegative(k))

  const out = ['# Google Ads: negative keywords', '', ...freshness(snapshot)]
  const conflicts: (string | number)[][] = []
  for (const k of positives) {
    const keyword = str(k['ad_group_criterion.keyword.text'])
    for (const negative of [...campaignNegatives, ...groupNegatives.filter((n) => n.group === str(k['ad_group.name']))]) {
      if (blocks(negative, keyword)) {
        conflicts.push([kwLabel(keyword, k['ad_group_criterion.keyword.match_type']), str(k['ad_group.name']), str(k['ad_group_criterion.status']), kwLabel(negative.text, negative.match), negative.group ? `ad group ${negative.group}` : 'campaign'])
      }
    }
  }
  out.push(`## Negatives that block one of our own keywords: ${conflicts.length}`, '')
  if (conflicts.length) out.push('A keyword in this list never shows for its own words while the negative stands.', '')
  out.push(...table(['Keyword', 'Ad group', 'Keyword status', 'Blocked by', 'Negative set on'], conflicts, 5))

  out.push(`## On the campaign: ${campaignNegatives.length}`, '')
  out.push(campaignNegatives.map((n) => kwLabel(n.text, n.match)).sort().join(', ') || '(none)', '')
  out.push(`## On ad groups: ${groupNegatives.length}`, '')
  const byGroup = new Map<string, string[]>()
  for (const n of groupNegatives) byGroup.set(n.group, [...(byGroup.get(n.group) ?? []), kwLabel(n.text, n.match)])
  for (const [group, list] of byGroup) out.push(`- **${group}:** ${list.sort().join(', ')}`)
  if (byGroup.size === 0) out.push('(none)')
  return out
}

function creativesView(snapshot: Snapshot): string[] {
  const now = new Date()
  const currency = snapshot.account?.currency ?? ''
  const daily = inWindow(rowsOf(snapshot, 'ad_daily'), now, 30)
  const out = ['# Google Ads: ads and assets', '', ...freshness(snapshot)]
  const lines = (value: Cell) =>
    (Array.isArray(value) ? value : []).map((entry) => {
      const line = entry as { text?: string; pinnedField?: string }
      return `${line.text ?? ''}${line.pinnedField ? ` (pinned ${line.pinnedField})` : ''} [${(line.text ?? '').length}]`
    })
  for (const ad of rowsOf(snapshot, 'ads')) {
    const id = str(ad['ad_group_ad.ad.id'])
    const t = sum(daily.filter((row) => str(row['ad_group_ad.ad.id']) === id))
    out.push(`## ${str(ad['ad_group.name'])}: ad ${id} (${str(ad['ad_group_ad.status'])})`, '')
    out.push(
      `Type ${str(ad['ad_group_ad.ad.type'])}, ad strength ${str(ad['ad_group_ad.ad_strength']) || '?'}, policy ${str(ad['ad_group_ad.policy_summary.approval_status']) || '?'} / ${str(ad['ad_group_ad.policy_summary.review_status']) || '?'}. ` +
        `Last 30 days: ${t.impressions} impr., ${t.clicks} clicks (${pct(t.clicks, t.impressions)}), ${money(t.cost, currency)}, ${t.conversions.toFixed(1)} conv.`,
    )
    out.push(`- **Lands on:** ${(Array.isArray(ad['ad_group_ad.ad.final_urls']) ? (ad['ad_group_ad.ad.final_urls'] as unknown[]) : []).join(', ') || '?'}`)
    out.push(`- **Shown path:** /${str(ad['ad_group_ad.ad.responsive_search_ad.path1'])}/${str(ad['ad_group_ad.ad.responsive_search_ad.path2'])}`)
    out.push(`- **Headlines (30 characters at most):** ${lines(ad['ad_group_ad.ad.responsive_search_ad.headlines']).join(' · ') || '?'}`)
    out.push(`- **Descriptions (90 at most):** ${lines(ad['ad_group_ad.ad.responsive_search_ad.descriptions']).join(' · ') || '?'}`)
    out.push('')
  }
  out.push('## Assets on the campaign', '')
  out.push(
    ...table(
      ['Kind', 'Status', 'Text', 'Link'],
      rowsOf(snapshot, 'campaign_assets').map((a) => [
        str(a['campaign_asset.field_type']),
        str(a['campaign_asset.status']),
        [a['asset.sitelink_asset.link_text'], a['asset.sitelink_asset.description1'], a['asset.sitelink_asset.description2'], a['asset.callout_asset.callout_text'], a['asset.structured_snippet_asset.header'], Array.isArray(a['asset.structured_snippet_asset.values']) ? (a['asset.structured_snippet_asset.values'] as unknown[]).join(', ') : '', a['asset.name']]
          .map(str)
          .filter(Boolean)
          .join(' / '),
        (Array.isArray(a['asset.final_urls']) ? (a['asset.final_urls'] as unknown[]) : []).join(', '),
      ]),
      4,
    ),
  )
  return out
}

async function conversionsView(snapshot: Snapshot): Promise<string[]> {
  const out = ['# Google Ads: conversion tracking', '', ...freshness(snapshot)]
  const goals = first(snapshot, 'campaign_goals')
  out.push('## Conversion actions of the account', '')
  out.push("The account also holds another business's conversion actions: they are not ours. PawCraft's is the purchase (category PURCHASE).", '')
  out.push(
    ...table(
      ['Action', 'Id', 'Status', 'Category', 'Primary', 'Counts', 'In "Conversions"', 'Click window', 'Default value', 'Attribution'],
      rowsOf(snapshot, 'conversion_actions').map((a) => [
        str(a['conversion_action.name']), str(a['conversion_action.id']), str(a['conversion_action.status']), str(a['conversion_action.category']),
        str(a['conversion_action.primary_for_goal']), str(a['conversion_action.counting_type']), str(a['conversion_action.include_in_conversions_metric']),
        `${str(a['conversion_action.click_through_lookback_window_days'])} d`,
        `${str(a['conversion_action.value_settings.default_value'])} ${str(a['conversion_action.value_settings.default_currency_code'])}${a['conversion_action.value_settings.always_use_default_value'] === true ? ' (always)' : ''}`,
        str(a['conversion_action.attribution_model_settings.attribution_model']),
      ]),
      10,
    ),
  )
  const selected = goals?.['campaign.selective_optimization.conversion_actions']
  const biddable = rowsOf(snapshot, 'campaign_conversion_goals').filter((g) => g['campaign_conversion_goal.biddable'] === true || g['campaign_conversion_goal.biddable'] === 'true')
  const goalLine = Array.isArray(selected) && selected.length
    ? `its own selection of actions, ${selected.join(', ')}`
    : biddable.length
      ? `these goals (category / origin): ${biddable.map((g) => `${str(g['campaign_conversion_goal.category'])} / ${str(g['campaign_conversion_goal.origin'])}`).join(', ')}`
      : 'not read (the goals table is empty or could not be read)'
  out.push(`The campaign bids on: ${goalLine}. Only PURCHASE should be there: a lead or contact goal in this list belongs to the other business and would feed bidding with its conversions.`, '')

  out.push('## Conversions Google recorded, last 60 days', '')
  const byDay = rowsOf(snapshot, 'conversions_daily').filter((row) => num(row['metrics.all_conversions']) > 0)
  out.push(
    ...table(
      ['Day (of the click)', 'Action', 'Conversions', 'Value', 'All conversions'],
      byDay
        .sort((a, b) => str(b['segments.date']).localeCompare(str(a['segments.date'])))
        .map((row) => [str(row['segments.date']), str(row['segments.conversion_action_name']), num(row['metrics.conversions']).toFixed(1), num(row['metrics.conversions_value']).toFixed(2), num(row['metrics.all_conversions']).toFixed(1)]),
      2,
    ),
  )
  const site = await paidRows(60)
  const paid = site.rows.filter((r) => r.status === 'paid')
  out.push('## Paid orders the site recorded from a Google Ads click, last 60 days', '')
  out.push(
    ...table(
      ['Quiz opened (UTC)', 'Ad group id', 'Keyword', 'Landing page'],
      paid.map((r) => [r.created_at.slice(0, 16).replace('T', ' '), r.utm_content ?? '—', r.utm_term ?? '—', r.landing_page ?? '—']),
      4,
    ),
  )
  const google = byDay.filter((row) => /achat|purchase/i.test(str(row['segments.conversion_action_name']))).reduce((n, row) => n + num(row['metrics.conversions']), 0)
  out.push(
    `Site: ${paid.length} paid order(s). Google: ${google.toFixed(1)} purchase conversion(s). They should be close. Google dates a conversion by the day of the click and can be a few days late; ` +
      'a lasting gap means the tag is losing orders (or counting twice) and bidding is being fed wrong data.',
    '',
  )
  return out
}

function segmentsView(snapshot: Snapshot): string[] {
  const currency = snapshot.account?.currency ?? ''
  const out = ['# Google Ads: device, hour, day and state, last 30 days', '', ...freshness(snapshot)]
  const line = (label: string, t: Totals) => [label, t.impressions, t.clicks, pct(t.clicks, t.impressions), per(t.cost, t.clicks, currency), money(t.cost, currency), t.conversions.toFixed(1)]
  const headers = ['', 'Impr.', 'Clicks', 'CTR', 'Avg CPC', 'Cost', 'Conv.']
  const group = (rows: Rec[], key: (row: Rec) => string) => {
    const groups = new Map<string, Totals>()
    for (const row of rows) groups.set(key(row), add(groups.get(key(row)) ?? ZERO, row))
    return groups
  }

  out.push('## Device', '')
  out.push(...table(headers, Array.from(group(rowsOf(snapshot, 'devices_30d'), (r) => str(r['segments.device']))).sort((a, b) => b[1].cost - a[1].cost).map(([k, t]) => line(k, t))))

  const hours = rowsOf(snapshot, 'hours_30d')
  out.push(`## Hour of the day (account time zone: ${snapshot.account?.timeZone ?? '?'}; US Eastern is 5 hours behind UTC in winter, 4 in summer)`, '')
  out.push(...table(headers, Array.from(group(hours, (r) => str(r['segments.hour']).padStart(2, '0'))).sort((a, b) => a[0].localeCompare(b[0])).map(([k, t]) => line(`${k}:00`, t))))
  out.push('## Day of the week', '')
  const order = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY']
  out.push(...table(headers, Array.from(group(hours, (r) => str(r['segments.day_of_week']))).sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0])).map(([k, t]) => line(k, t))))

  const states = new Map(rowsOf(snapshot, 'us_states').map((s) => [str(s['geo_target_constant.resource_name']), str(s['geo_target_constant.name'])]))
  out.push('## State (where the person was, or showed interest)', '')
  out.push(
    ...table(
      headers,
      Array.from(group(rowsOf(snapshot, 'regions_30d'), (r) => states.get(str(r['segments.geo_target_region'])) ?? (str(r['segments.geo_target_region']) || 'unknown')))
        .sort((a, b) => b[1].cost - a[1].cost)
        .slice(0, 30)
        .map(([k, t]) => line(k, t)),
    ),
  )
  out.push('## Landing pages', '')
  out.push(
    ...table(
      ['URL', 'Clicks', 'Cost', 'Mobile-friendly clicks', 'Speed score'],
      rowsOf(snapshot, 'landing_pages_30d').map((p) => [str(p['landing_page_view.unexpanded_final_url']), num(p['metrics.clicks']), money(num(p['metrics.cost_micros']) / 1_000_000, currency), share(p['metrics.mobile_friendly_clicks_percentage']), str(p['metrics.speed_score']) || '—']),
    ),
  )
  return out
}

async function funnelView(snapshot: Snapshot | null, args: string[]): Promise<string[]> {
  const days = flagValue(args, 'days', 30, 90)
  const site = await paidRows(days)
  const names = new Map((snapshot ? rowsOf(snapshot, 'ad_groups') : []).map((g) => [str(g['ad_group.id']), str(g['ad_group.name'])]))
  const out = [`# Google Ads clicks on the site, last ${days} days`, '']
  out.push(
    `From the site's database, not from Google: every quiz opened by a visitor who arrived through a Google Ads click (${site.rows.length}), followed to wherever it went. ` +
      `The owner's tests are left out (${site.tests}). A visitor who reloads the page opens a second quiz: several opens in the same minute are usually one person, so read opens against Google's clicks.`,
    '',
  )
  if (site.stripeError) out.push(`**Stripe could not be read (${site.stripeError}): $0 test orders may be counted as paid.**`, '')
  const c = counts(site.rows)
  out.push(...table(['Stage', 'Count'], [['Quiz opened', c.opens], ['Started (step 1 submitted)', c.starts], ['Email given', c.emails], ['Checkout started', c.checkouts], ['Paid', c.paid]]))

  const group = (title: string, key: (row: PaidRow) => string, newestFirst = false) => {
    const groups = new Map<string, PaidRow[]>()
    for (const row of site.rows) groups.set(key(row), [...(groups.get(key(row)) ?? []), row])
    const sorted = Array.from(groups).sort((a, b) => (newestFirst ? b[0].localeCompare(a[0]) : b[1].length - a[1].length))
    out.push(`## ${title}`, '')
    out.push(...table(['', ...SITE_HEADERS], sorted.slice(0, 40).map(([k, rows]) => [k, ...siteCells(counts(rows))])))
  }
  group('By ad group', (r) => (r.utm_content ? (names.get(r.utm_content) ?? `ad group ${r.utm_content}`) : '(not recorded)'))
  group('By keyword (utm_term)', (r) => r.utm_term ?? '(not recorded)')
  group('By landing page', (r) => r.landing_page ?? '(not recorded)')
  group('By quiz', (r) => r.quiz ?? 'general')
  group('By day (UTC), newest first', (r) => r.created_at.slice(0, 10), true)

  const started = site.rows.filter((r) => r.current_step >= 1 || r.status !== 'partial').slice(0, 25)
  out.push('## The last journeys that went past the first screen', '')
  for (const r of started) {
    const stage = r.status === 'paid' ? 'paid' : r.stripe_session_id ? 'checkout started' : r.email || r.status !== 'partial' ? 'email given' : `step ${r.current_step}`
    out.push(`- ${r.created_at.slice(0, 16).replace('T', ' ')} · ${r.quiz ?? 'general'} · ${stage} · ${r.utm_content ? (names.get(r.utm_content) ?? r.utm_content) : '?'} · keyword "${r.utm_term ?? '?'}" · landing ${r.landing_page ?? '?'}`)
  }
  if (started.length === 0) out.push('None.')
  return out
}

async function changesView(snapshot: Snapshot): Promise<string[]> {
  const campaign = str(first(snapshot, 'campaign')?.['campaign.resource_name'])
  const out = ['# Google Ads: what changed, last 14 days', '', ...freshness(snapshot)]
  out.push('Every change made to this campaign, whoever made it (changes to account-level assets are not listed): the owner in the interface (GOOGLE_ADS_WEB_CLIENT), the bridge script (GOOGLE_ADS_SCRIPTS), or Google itself (recommendations applied automatically).', '')
  // Only what names this campaign: the account also holds another business's campaign and assets
  const events = rowsOf(snapshot, 'changes').filter((e) => campaign && str(e['change_event.campaign']) === campaign)
  out.push(
    ...table(
      ['When (account time)', 'What', 'Operation', 'By', 'Fields'],
      events.slice(0, 120).map((e) => [str(e['change_event.change_date_time']).slice(0, 16), str(e['change_event.change_resource_type']), str(e['change_event.resource_change_operation']), str(e['change_event.client_type']), str(e['change_event.changed_fields']).slice(0, 140)]),
      5,
    ),
  )
  const recommendations = rowsOf(snapshot, 'recommendations').filter((r) => campaign && str(r['recommendation.campaign']) === campaign && r['recommendation.dismissed'] !== true)
  const kinds = new Map<string, number>()
  for (const r of recommendations) kinds.set(str(r['recommendation.type']), (kinds.get(str(r['recommendation.type'])) ?? 0) + 1)
  out.push(`## Google's open recommendations: ${recommendations.length}`, '')
  out.push(Array.from(kinds).map(([kind, n]) => `${kind} × ${n}`).join(', ') || '(none)', '')
  out.push(...(await queueView(60)).slice(1))
  return out
}

async function queueView(limit = 40): Promise<string[]> {
  const queue = await readDoc<Queue>(QUEUE_KEY)
  const ops = queue?.ops ?? []
  const out = ['# Google Ads: your changes', '']
  const pending = ops.filter((o) => o.status === 'pending')
  out.push(`## Waiting for the script's next run: ${pending.length}`, '')
  for (const o of pending) out.push(`- ${o.id} · queued ${o.queued_at.slice(0, 16).replace('T', ' ')} UTC · ${describeOp(o)}\n  ${o.reason}`)
  if (pending.length === 0) out.push('Nothing.')
  out.push('', `## Done, newest first (the change log)`, '')
  const done = ops.filter((o) => o.status !== 'pending').reverse().slice(0, limit)
  for (const o of done) {
    out.push(`- ${o.id} · **${o.status}** ${o.done_at?.slice(0, 16).replace('T', ' ') ?? ''} UTC · ${describeOp(o)}${o.message ? `\n  Script: ${o.message}` : ''}\n  ${o.reason}`)
  }
  if (done.length === 0) out.push('Nothing yet.')
  return out
}

function rawView(snapshot: Snapshot, name: string | undefined): string[] {
  const available = [...Object.keys(snapshot.results), ...Object.keys(snapshot.custom ?? {}).map((n) => `custom:${n}`)]
  if (!name) return ['Tables: ' + available.join(', ')]
  const result = name.startsWith('custom:') ? snapshot.custom?.[name.slice(7)] : (snapshot.results[name] ?? snapshot.custom?.[name])
  if (!result) throw new AdsError(`no table "${name}". Tables: ${available.join(', ')}`)
  const out = [`# ${name}`, '']
  if ('query' in result) out.push(`Query: \`${(result as CustomResult).query}\` (ran ${(result as CustomResult).ranAt.slice(0, 16).replace('T', ' ')} UTC)`, '')
  if (result.error) return [...out, `**The script could not run it:** ${result.error}`]
  out.push(`${result.rows.length} row(s)${result.truncated ? ' (cut by the script: add a LIMIT or a narrower WHERE)' : ''}.`, '')
  out.push(...table(result.fields, result.rows.slice(0, 400).map((row) => row.map((cell) => (cell !== null && typeof cell === 'object' ? JSON.stringify(cell) : str(cell)).slice(0, 200))), 99))
  return out
}

/** `sys.mjs ads [view]`: what the agent reads */
export async function adsMarkdown(args: string[]): Promise<string> {
  const view = args[0] && !args[0].startsWith('--') ? args[0] : ''
  const rest = view ? args.slice(1) : args
  switch (view) {
    case '':
      return (await overview(await load(), rest)).join('\n')
    case 'keywords': {
      const [snapshot, site] = await Promise.all([load(), paidRows(60)])
      return keywordsView(snapshot, rest, site.rows).join('\n')
    }
    case 'terms':
      return termsView(await load(), rest).join('\n')
    case 'negatives':
      return negativesView(await load()).join('\n')
    case 'creatives':
      return creativesView(await load()).join('\n')
    case 'conversions':
      return (await conversionsView(await load())).join('\n')
    case 'segments':
      return segmentsView(await load()).join('\n')
    case 'funnel':
      // The site's own data: readable even before the bridge has ever reported
      return (await funnelView(await readDoc<Snapshot>(SNAPSHOT_KEY), rest)).join('\n')
    case 'changes':
      return (await changesView(await load())).join('\n')
    case 'queue':
      return (await queueView()).join('\n')
    case 'raw':
      return rawView(await load(), rest[0]).join('\n')
    case 'cancel':
      return cancelOp(rest[0] ?? '')
    default:
      throw new AdsError(`unknown view "${view}". Views: ${VIEWS.join(', ')}`)
  }
}
