import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'
import { safeEqual } from '@/lib/admin-session'
import { AD_MEDIUMS, evaluateHardStops } from '@/lib/ad-guard'
import { MAX_AUTO_ATTEMPTS } from '@/lib/generate-plan'
import { sendAdsPausedAlert } from '@/lib/email'
import { SITE_URL } from '@/lib/site'

// How far back the hard stops look at spend. The stop-loss is a few days of
// budget, so two months is far more than it can ever need.
const LOOKBACK_DAYS = 60
// A failed plan only blocks the ads while the order is recent: an old failure
// that nobody reset says nothing about whether delivery works today.
const DELIVERY_WINDOW_MS = 48 * 60 * 60 * 1000
const MAX_ROWS = 2000

const DAY = /^\d{4}-\d{2}-\d{2}$/

/** What the Google Ads script sends for one campaign on one day */
interface IncomingRow {
  day: string
  campaignId: string
  campaignName: string | null
  status: string | null
  costMicros: number
  clicks: number
  impressions: number
  conversions: number
  conversionsValue: number
}

const num = (value: unknown): number => {
  const n = typeof value === 'string' ? Number(value) : value
  return typeof n === 'number' && Number.isFinite(n) && n >= 0 ? n : 0
}
const text = (value: unknown, max: number): string | null =>
  typeof value === 'string' && value.trim() ? value.trim().slice(0, max) : null

function parseRows(input: unknown): IncomingRow[] {
  if (!Array.isArray(input)) return []
  const rows: IncomingRow[] = []
  for (const item of input.slice(0, MAX_ROWS)) {
    if (!item || typeof item !== 'object') continue
    const r = item as Record<string, unknown>
    const day = text(r.day, 10)
    // Campaign IDs arrive as numbers or strings depending on the report
    const campaignId = text(typeof r.campaignId === 'number' ? String(r.campaignId) : r.campaignId, 40)
    if (!day || !DAY.test(day) || !campaignId) continue
    rows.push({
      day,
      campaignId,
      campaignName: text(r.campaignName, 200),
      status: text(r.status, 20),
      costMicros: num(r.costMicros),
      clicks: Math.round(num(r.clicks)),
      impressions: Math.round(num(r.impressions)),
      conversions: num(r.conversions),
      conversionsValue: num(r.conversionsValue),
    })
  }
  return rows
}

/** A search-term or keyword row of the 30-day snapshots; `key` fields are required */
function parseSnapshot(input: unknown, keys: string[], texts: string[]): Record<string, string | number | null>[] {
  if (!Array.isArray(input)) return []
  const out: Record<string, string | number | null>[] = []
  for (const item of input.slice(0, MAX_ROWS)) {
    if (!item || typeof item !== 'object') continue
    const r = item as Record<string, unknown>
    const row: Record<string, string | number | null> = {}
    let complete = true
    for (const key of keys) {
      const value = text(typeof r[key] === 'number' ? String(r[key]) : r[key], 200)
      if (!value) complete = false
      row[key] = value
    }
    if (!complete) continue
    for (const key of texts) row[key] = text(r[key], 200)
    row.cost_cents = Math.round(num(r.costMicros) / 10_000)
    row.clicks = Math.round(num(r.clicks))
    row.impressions = Math.round(num(r.impressions))
    row.conversions = num(r.conversions)
    out.push(row)
  }
  return out
}

const dayOf = (iso: string | null | undefined): string | null => (iso ? iso.slice(0, 10) : null)

function daysBefore(day: string, days: number): string {
  const date = new Date(`${day}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() - days)
  return date.toISOString().slice(0, 10)
}

/**
 * POST /api/ads/sync — called every hour by the Google Ads script
 * (scripts/google-ads/pawcraft-sync.js), with `Authorization: Bearer <ADS_SYNC_SECRET>`.
 *
 * Two jobs in one call, so the script needs a single request:
 *   1. store what each campaign cost on each of the last few days (ad_spend_daily)
 *   2. answer with what the script must do now: `run` or `pause`. The answer comes
 *      from the hard stops in lib/ad-guard.ts. Once paused, the answer stays
 *      `pause` until someone presses "Resume ads" on /admin.
 *   3. take the 30-day search terms and keywords the agents read, and hand back
 *      the changes they have queued (ad_commands). The script applies them and
 *      calls again with `{ results: [...] }`.
 *
 * Unlike the cron routes, this one is called from outside Vercel, so it refuses
 * every request while ADS_SYNC_SECRET is not set.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.ADS_SYNC_SECRET
  if (!secret) {
    return NextResponse.json({ error: 'ADS_SYNC_SECRET is not set on the server.' }, { status: 503 })
  }
  const header = req.headers.get('authorization') ?? ''
  if (!(await safeEqual(header, `Bearer ${secret}`))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: Record<string, unknown>
  try {
    body = (await req.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  // The script's second call of a run: what became of the commands it was given
  if (Array.isArray(body.results)) {
    const supabase = createServerClient()
    let recorded = 0
    for (const item of body.results.slice(0, 50)) {
      const r = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>
      const id = text(r.id, 40)
      if (!id) continue
      const message = text(r.message, 500)
      const { data: updated, error } = await supabase
        .from('ad_commands')
        .update({ status: r.ok === true ? 'done' : 'failed', result: message, finished_at: new Date().toISOString() })
        .eq('id', id)
        .eq('status', 'sent')
        .select('decision_id')
      if (error) {
        console.error('[ads/sync] could not record a command result:', error.message)
        continue
      }
      recorded += 1

      // The decision behind the command now has its outcome. One the owner
      // approved moves on to `executed`; a failed one stays visible as failed.
      const decisionId = updated?.[0]?.decision_id
      if (decisionId) {
        const outcome = `${r.ok === true ? 'Applied' : 'Failed'} in Google Ads: ${message ?? 'no detail'}`
        await supabase.from('decisions').update({ outcome }).eq('id', decisionId)
        if (r.ok === true) {
          await supabase.from('decisions').update({ status: 'executed' }).eq('id', decisionId).eq('status', 'approved')
        }
      }
    }
    return NextResponse.json({ ok: true, recorded })
  }

  const today = text(body.today, 10)
  if (!today || !DAY.test(today)) {
    return NextResponse.json({ error: '`today` must be YYYY-MM-DD in the ad account time zone.' }, { status: 400 })
  }
  const currency = (text(body.currency, 3) ?? 'usd').toLowerCase()
  const rows = parseRows(body.rows)
  const budgetTotalCents =
    body.budgetTotalMicros === undefined ? null : Math.round(num(body.budgetTotalMicros) / 10_000)

  const supabase = createServerClient()

  // The limits row doubles as the "has migration 011 run?" check
  const { data: limits, error: limitsError } = await supabase.from('limits').select('*').eq('id', true).maybeSingle()
  if (limitsError || !limits) {
    console.error('[ads/sync] limits not readable — has supabase/migrations/011_autonomy.sql been run?', limitsError?.message)
    // Not an error for the script: it keeps the ads as they are and tries again next hour
    return NextResponse.json({
      ok: false,
      action: 'run',
      note: 'Not set up yet: run supabase/migrations/011_autonomy.sql in the Supabase SQL Editor.',
    })
  }

  // 1. Store the spend
  if (rows.length > 0) {
    const syncedAt = new Date().toISOString()
    const { error: upsertError } = await supabase.from('ad_spend_daily').upsert(
      rows.map((r) => ({
        day: r.day,
        platform: 'google',
        campaign_id: r.campaignId,
        campaign_name: r.campaignName,
        campaign_status: r.status,
        cost_cents: Math.round(r.costMicros / 10_000),
        clicks: r.clicks,
        impressions: r.impressions,
        conversions: r.conversions,
        conversions_value_cents: Math.round(r.conversionsValue * 100),
        currency,
        synced_at: syncedAt,
      })),
      { onConflict: 'day,platform,campaign_id' },
    )
    if (upsertError) {
      console.error('[ads/sync] could not store spend:', upsertError.message)
      return NextResponse.json({ error: 'Could not store spend', detail: upsertError.message }, { status: 500 })
    }
  }

  // Search terms and keywords: a 30-day picture, replaced whole on every sync.
  // Before migration 012 the tables don't exist: logged, and the sync carries on.
  const snapshotAt = new Date().toISOString()
  const snapshots = [
    {
      table: 'ad_search_terms',
      conflict: 'term,campaign_id,ad_group_id',
      rows: parseSnapshot(body.searchTerms, ['term', 'campaignId', 'adGroupId'], ['campaignName', 'adGroupName']),
    },
    {
      table: 'ad_keywords',
      conflict: 'keyword_id,ad_group_id',
      rows: parseSnapshot(body.keywords, ['keywordId', 'adGroupId', 'campaignId'], ['campaignName', 'adGroupName', 'text', 'matchType', 'status']),
    },
  ]
  for (const snapshot of snapshots) {
    if (snapshot.rows.length === 0) continue
    const records = snapshot.rows.map((r) => ({
      ...Object.fromEntries(Object.entries(r).map(([key, value]) => [key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`), value])),
      synced_at: snapshotAt,
    }))
    const { error } = await supabase.from(snapshot.table).upsert(records, { onConflict: snapshot.conflict })
    if (error) {
      console.error(`[ads/sync] could not store ${snapshot.table}:`, error.message)
      continue
    }
    // Rows the script no longer reports have dropped out of the 30 days
    await supabase.from(snapshot.table).delete().lt('synced_at', snapshotAt)
  }

  // 2. Decide: may the ads run?
  const fxRate = Number(limits.ads_fx_rate) > 0 ? Number(limits.ads_fx_rate) : 1

  const [spendResult, adOrderResult, latestOrderResult] = await Promise.all([
    supabase
      .from('ad_spend_daily')
      .select('day, cost_cents')
      .eq('platform', 'google')
      .gte('day', daysBefore(today, LOOKBACK_DAYS)),
    // Before migration 007 the utm columns don't exist: this errors, and counts as "no ad order yet"
    supabase
      .from('submissions')
      .select('created_at')
      .eq('status', 'paid')
      .eq('utm_source', 'google')
      .in('utm_medium', AD_MEDIUMS)
      .order('created_at', { ascending: false })
      .limit(1),
    supabase
      .from('submissions')
      .select('created_at, plan_status, plan_attempts')
      .eq('status', 'paid')
      .order('created_at', { ascending: false })
      .limit(1),
  ])

  if (spendResult.error) {
    console.error('[ads/sync] could not read spend back:', spendResult.error.message)
    return NextResponse.json({ error: 'Could not read spend', detail: spendResult.error.message }, { status: 500 })
  }

  const latestOrder = latestOrderResult.data?.[0]
  const latestOrderPlanFailed = Boolean(
    latestOrder &&
      latestOrder.plan_status === 'failed' &&
      (latestOrder.plan_attempts ?? 0) >= MAX_AUTO_ATTEMPTS &&
      Date.now() - new Date(latestOrder.created_at).getTime() < DELIVERY_WINDOW_MS,
  )

  const breaches = evaluateHardStops({
    today,
    dailyAdBudgetCents: limits.daily_ad_budget_cents,
    stopLossCents: limits.stop_loss_cents,
    spend: (spendResult.data ?? []).map((s) => ({ day: s.day, costCents: Math.round(s.cost_cents * fxRate) })),
    lastAdOrderDay: dayOf(adOrderResult.data?.[0]?.created_at),
    stopLossResetDay: dayOf(limits.stop_loss_reset_at),
    latestOrderPlanFailed,
  })

  const wasPaused = Boolean(limits.ads_paused)
  const pauseNow = !wasPaused && breaches.length > 0
  const reasons = breaches.map((b) => b.message)

  const { error: updateError } = await supabase
    .from('limits')
    .update({
      ads_last_sync_at: new Date().toISOString(),
      ads_currency: currency,
      ...(budgetTotalCents === null ? {} : { ads_budget_total_cents: budgetTotalCents }),
      ...(pauseNow
        ? { ads_paused: true, ads_paused_reason: reasons.join(' '), ads_paused_at: new Date().toISOString() }
        : {}),
    })
    .eq('id', true)
  if (updateError) {
    console.error('[ads/sync] could not update limits:', updateError.message)
    return NextResponse.json({ error: 'Could not update limits', detail: updateError.message }, { status: 500 })
  }

  if (pauseNow) {
    // The pause itself is already saved above. The record and the alert must not undo it if they fail.
    const { error: decisionError } = await supabase.from('decisions').insert({
      agent: 'sensor',
      level: 'auto',
      status: 'executed',
      title: 'Paused every Google Ads campaign',
      detail: reasons.join(' '),
      evidence: { breaches },
    })
    if (decisionError) console.error('[ads/sync] could not record the pause:', decisionError.message)

    try {
      await sendAdsPausedAlert({ reasons, adminUrl: `${SITE_URL}/admin` })
    } catch (err) {
      console.error('[ads/sync] alert not sent:', err)
    }
  }

  const paused = wasPaused || pauseNow

  // 3. Hand over the changes the agents have queued. None while paused: a pause
  // means "touch nothing until the owner resumes".
  let commands: { id: string; kind: string; params: Record<string, unknown> }[] = []
  if (!paused) {
    const { data: queued, error: queueError } = await supabase
      .from('ad_commands')
      .select('id, kind, params')
      .eq('status', 'queued')
      .order('created_at', { ascending: true })
      .limit(20)
    if (queueError) {
      // Before migration 012 there is no queue
      console.error('[ads/sync] no command queue:', queueError.message)
    } else if (queued && queued.length > 0) {
      const { error: sentError } = await supabase
        .from('ad_commands')
        .update({ status: 'sent', sent_at: new Date().toISOString() })
        .in('id', queued.map((c) => c.id))
      if (!sentError) {
        commands = queued.map((c) => {
          const params = { ...(c.params as Record<string, unknown>) }
          // Budgets are kept in US cents; the script sets them in the account's own currency
          if (typeof params.amountCents === 'number') params.amount = Math.round(params.amountCents / fxRate) / 100
          return { id: c.id, kind: c.kind, params }
        })
      }
    }
  }

  return NextResponse.json({
    commands,
    ok: true,
    action: paused ? 'pause' : 'run',
    reasons: paused ? (pauseNow ? reasons : [limits.ads_paused_reason ?? 'Paused earlier; resume from /admin.']) : [],
    stored: rows.length,
  })
}
