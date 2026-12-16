/**
 * The agents' command line: how an agent session reads the business and writes
 * back what it did. Every agent uses it, so every action lands in the same
 * tables and shows on /admin/today. See agents/README.md for the rules.
 *
 *   npx tsx scripts/agents/brain.ts <command> [--option value ...]
 *
 *   snapshot                    everything an agent needs to know, as JSON
 *   approved  --agent A         proposals of yours the owner approved, not yet carried out
 *   decide    --agent A --level auto|report|approval --title T [--detail D] [--evidence JSON]
 *   ad-command --agent A --title T --detail D --kind K --params JSON [--evidence JSON]
 *   done      --id ID --outcome TEXT
 *   learn     --area A --lesson L [--evidence JSON] [--source S]
 *   brief     --file PATH       store today's morning brief (markdown)
 *   run       --agent A --status ok|failed|skipped --summary S
 *
 * Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the environment.
 * With STRIPE_SECRET_KEY as well, revenue is the real figure; without it, an estimate.
 */

import { readFileSync } from 'node:fs'
import { createServerClient } from '../../lib/supabase'
import { AD_COMMAND_LEVEL, parseAdCommand } from '../../lib/ad-commands'

const AGENTS = ['chief', 'paid', 'organic', 'conversion', 'email', 'support']
const LEVELS = ['auto', 'report', 'approval']

function parseArgs(argv: string[]): Record<string, string> {
  const args: Record<string, string> = {}
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) continue
    args[argv[i].slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true'
  }
  return args
}

function fail(message: string): never {
  console.error(`brain: ${message}`)
  process.exit(1)
}

function need(args: Record<string, string>, key: string): string {
  const value = args[key]
  if (!value || value === 'true') fail(`--${key} is required`)
  return value
}

function json(args: Record<string, string>, key: string): unknown {
  if (!args[key]) return null
  try {
    return JSON.parse(args[key])
  } catch {
    fail(`--${key} is not valid JSON`)
  }
}

function agentOf(args: Record<string, string>): string {
  const agent = need(args, 'agent')
  if (!AGENTS.includes(agent)) fail(`--agent must be one of ${AGENTS.join(', ')}`)
  return agent
}

const supabase = () => createServerClient()

async function rows<T>(query: PromiseLike<{ data: T[] | null; error: { message: string } | null }>, what: string): Promise<T[]> {
  const { data, error } = await query
  if (error) {
    // A missing table means a migration has not been run: say so, carry on with nothing
    console.error(`brain: ${what} not readable (${error.message})`)
    return []
  }
  return data ?? []
}

// ── snapshot ───────────────────────────────────────────────────────────────

async function snapshot() {
  // lib/stripe.ts builds its client when loaded; give it something to hold when
  // the key is absent. Revenue then comes back as "not ok" and is estimated.
  const stripeKey = Boolean(process.env.STRIPE_SECRET_KEY)
  process.env.STRIPE_SECRET_KEY ??= 'sk_not_set'
  const { getAdminStats } = await import('../../lib/admin-data')

  const db = supabase()
  const since = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString()

  const [week, month, limits, spend, terms, keywords, decisions, learnings, experiments, runs, commands, addons] =
    await Promise.all([
      getAdminStats('7d'),
      getAdminStats('30d'),
      rows(db.from('limits').select('*').eq('id', true), 'limits'),
      rows(db.from('ad_spend_daily').select('day, campaign_id, campaign_name, campaign_status, cost_cents, clicks, impressions, conversions, currency').gte('day', since(30).slice(0, 10)).order('day', { ascending: false }).limit(1000), 'ad_spend_daily'),
      rows(db.from('ad_search_terms').select('term, campaign_id, campaign_name, ad_group_id, ad_group_name, cost_cents, clicks, impressions, conversions').order('cost_cents', { ascending: false }).limit(300), 'ad_search_terms'),
      rows(db.from('ad_keywords').select('keyword_id, ad_group_id, campaign_id, campaign_name, ad_group_name, text, match_type, status, cost_cents, clicks, impressions, conversions').order('cost_cents', { ascending: false }).limit(300), 'ad_keywords'),
      rows(db.from('decisions').select('id, agent, level, status, title, detail, outcome, created_at, decided_at').gte('created_at', since(21)).order('created_at', { ascending: false }).limit(200), 'decisions'),
      rows(db.from('learnings').select('id, area, lesson, created_at').is('retired_at', null).order('created_at', { ascending: false }).limit(100), 'learnings'),
      rows(db.from('experiments').select('*').in('status', ['draft', 'running']), 'experiments'),
      rows(db.from('agent_runs').select('agent, status, summary, started_at').gte('started_at', since(8)).order('started_at', { ascending: false }).limit(60), 'agent_runs'),
      rows(db.from('ad_commands').select('id, kind, params, status, result, created_at').gte('created_at', since(8)).order('created_at', { ascending: false }).limit(60), 'ad_commands'),
      rows(db.from('submission_addons').select('addon_id, amount_cents, created_at').gte('created_at', since(30)), 'submission_addons'),
    ])

  const trim = (s: Awaited<ReturnType<typeof getAdminStats>>) => ({
    totals: s.totals,
    revenue: s.revenue.ok
      ? { real: true, netCents: s.revenue.net, refundedCents: s.revenue.refunded, charges: s.revenue.charges }
      : { real: false, note: stripeKey ? s.revenue.error : 'STRIPE_SECRET_KEY not set here: estimate revenue as paid orders x 2700 cents' },
    quizzes: s.sections.map((q) => ({ id: q.id, path: q.path, totals: q.totals, funnel: q.funnel, answers: q.breakdowns })),
    trafficSources: s.traffic.sources,
    campaignsByUtm: s.traffic.campaigns,
    landingPages: s.traffic.landingPages,
    googleAds: {
      spendCents: s.ads.spendCents,
      clicks: s.ads.clicks,
      orders: s.ads.orders,
      campaigns: s.ads.campaigns,
    },
    planHealth: s.planHealth,
    recoveryEmails: s.recovery,
  })

  const addonCounts: Record<string, number> = {}
  for (const a of addons as { addon_id: string }[]) addonCounts[a.addon_id] = (addonCounts[a.addon_id] ?? 0) + 1

  console.log(
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        note: 'Money is in US cents unless a currency says otherwise. Ad spend in ad_* tables is in the ad account currency; multiply by limits.ads_fx_rate for dollars.',
        limits: limits[0] ?? null,
        last7Days: trim(week),
        last30Days: trim(month),
        addonsSoldLast30Days: addonCounts,
        adSpendByDay: spend,
        adSearchTerms: terms,
        adKeywords: keywords,
        adCommandsLast8Days: commands,
        decisionsLast21Days: decisions,
        learnings,
        experiments,
        agentRunsLast8Days: runs,
      },
      null,
      1,
    ),
  )
}

// ── writing ────────────────────────────────────────────────────────────────

async function insertDecision(fields: Record<string, unknown>): Promise<string> {
  const { data, error } = await supabase().from('decisions').insert(fields).select('id').single()
  if (error || !data) fail(`decision not saved: ${error?.message ?? 'no row returned'}`)
  return data.id as string
}

async function decide(args: Record<string, string>) {
  const level = need(args, 'level')
  if (!LEVELS.includes(level)) fail(`--level must be one of ${LEVELS.join(', ')}`)
  const id = await insertDecision({
    agent: agentOf(args),
    level,
    // A proposal waits for the owner; anything else has already been done
    status: level === 'approval' ? 'proposed' : 'executed',
    title: need(args, 'title').slice(0, 200),
    detail: args.detail ?? null,
    evidence: json(args, 'evidence'),
  })
  console.log(JSON.stringify({ ok: true, id, status: level === 'approval' ? 'proposed' : 'executed' }))
}

async function adCommand(args: Record<string, string>) {
  const agent = agentOf(args)
  const { data: limits, error } = await supabase().from('limits').select('daily_ad_budget_cents, ads_paused').eq('id', true).maybeSingle()
  if (error || !limits) fail('limits not readable: has migration 011 been run?')
  if (limits.ads_paused) fail('the ads are paused by a hard stop: no command is accepted until the owner resumes them')

  const parsed = parseAdCommand(need(args, 'kind'), json(args, 'params'), limits.daily_ad_budget_cents)
  if (!parsed.ok) fail(parsed.error)
  const { command } = parsed
  const needsApproval = AD_COMMAND_LEVEL[command.kind] === 'approval'

  const decisionId = await insertDecision({
    agent,
    level: needsApproval ? 'approval' : 'auto',
    status: needsApproval ? 'proposed' : 'executed',
    title: need(args, 'title').slice(0, 200),
    detail: need(args, 'detail'),
    evidence: json(args, 'evidence'),
    // Approving the decision on /admin/today is what queues the command
    action: { type: 'ad_command', kind: command.kind, params: command.params },
  })

  if (!needsApproval) {
    const { error: queueError } = await supabase()
      .from('ad_commands')
      .insert({ kind: command.kind, params: command.params, decision_id: decisionId })
    if (queueError) fail(`command not queued: ${queueError.message}`)
  }

  console.log(JSON.stringify({ ok: true, decisionId, queued: !needsApproval, waitsForOwner: needsApproval }))
}

async function approved(args: Record<string, string>) {
  const list = await rows(
    supabase()
      .from('decisions')
      .select('id, title, detail, evidence, action, decided_at')
      .eq('agent', agentOf(args))
      .eq('status', 'approved')
      .order('decided_at', { ascending: true }),
    'decisions',
  )
  console.log(JSON.stringify(list, null, 1))
}

async function done(args: Record<string, string>) {
  const { error } = await supabase()
    .from('decisions')
    .update({ status: 'executed', outcome: need(args, 'outcome') })
    .eq('id', need(args, 'id'))
    .in('status', ['approved', 'executed'])
  if (error) fail(`not updated: ${error.message}`)
  console.log(JSON.stringify({ ok: true }))
}

async function learn(args: Record<string, string>) {
  const { error } = await supabase().from('learnings').insert({
    area: need(args, 'area'),
    lesson: need(args, 'lesson').slice(0, 600),
    evidence: json(args, 'evidence'),
    source: args.source ?? null,
  })
  if (error) fail(`lesson not saved: ${error.message}`)
  console.log(JSON.stringify({ ok: true }))
}

async function brief(args: Record<string, string>) {
  const body = readFileSync(need(args, 'file'), 'utf8').trim()
  if (!body) fail('the brief is empty')
  const day = new Date().toISOString().slice(0, 10)
  const { error } = await supabase().from('briefs').upsert({ day, body: body.slice(0, 20_000) }, { onConflict: 'day' })
  if (error) fail(`brief not saved: ${error.message}`)
  console.log(JSON.stringify({ ok: true, day }))
}

async function run(args: Record<string, string>) {
  const status = need(args, 'status')
  if (!['ok', 'failed', 'skipped'].includes(status)) fail('--status must be ok, failed or skipped')
  const { error } = await supabase().from('agent_runs').insert({
    agent: agentOf(args),
    status,
    summary: need(args, 'summary').slice(0, 2000),
    finished_at: new Date().toISOString(),
  })
  if (error) fail(`run not saved: ${error.message}`)
  console.log(JSON.stringify({ ok: true }))
}

const COMMANDS: Record<string, (args: Record<string, string>) => Promise<void>> = {
  snapshot,
  approved,
  decide,
  'ad-command': adCommand,
  done,
  learn,
  brief,
  run,
}

const [name, ...rest] = process.argv.slice(2)
const command = COMMANDS[name ?? '']
if (!command) fail(`unknown command "${name ?? ''}". One of: ${Object.keys(COMMANDS).join(', ')}`)
command(parseArgs(rest)).catch((err) => fail(err instanceof Error ? err.message : String(err)))
