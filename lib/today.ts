// Server-only data for the morning page (app/admin/today): what the agents want
// from the owner, what they did, and whether they are running. Uses the
// service-role Supabase client; never import from client code.
import { createServerClient } from './supabase'

export interface DecisionRow {
  id: string
  agent: string
  level: string
  status: string
  title: string
  detail: string | null
  outcome: string | null
  created_at: string
  decided_at: string | null
}

export interface AgentRunRow {
  agent: string
  status: string
  summary: string | null
  started_at: string
  /** Hours since it started, worked out when the page data is loaded */
  ageHours: number
}

export interface TodayData {
  /** False until migration 011 has created the decisions table */
  available: boolean
  /** The chief of staff's latest brief (markdown); null before migration 012 or the first run */
  brief: { day: string; body: string } | null
  /** Proposals waiting for a yes or a no, oldest first */
  waiting: DecisionRow[]
  /** Approved, and not carried out yet by the agent or the Google Ads script */
  inProgress: DecisionRow[]
  /** Everything done or settled in the last 48 hours, newest first */
  recent: DecisionRow[]
  /** Each agent's most recent run */
  runs: AgentRunRow[]
}

const DECISION_COLUMNS = 'id, agent, level, status, title, detail, outcome, created_at, decided_at'
const RECENT_MS = 48 * 60 * 60 * 1000

export async function getToday(): Promise<TodayData> {
  const supabase = createServerClient()
  const recentSince = new Date(Date.now() - RECENT_MS).toISOString()
  const runsSince = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()

  const [waiting, inProgress, recent, brief, runs] = await Promise.all([
    supabase.from('decisions').select(DECISION_COLUMNS).eq('status', 'proposed').order('created_at', { ascending: true }).limit(50),
    supabase.from('decisions').select(DECISION_COLUMNS).eq('status', 'approved').order('decided_at', { ascending: true }).limit(50),
    supabase
      .from('decisions')
      .select(DECISION_COLUMNS)
      .in('status', ['executed', 'rejected', 'undone'])
      .gte('created_at', recentSince)
      .order('created_at', { ascending: false })
      .limit(60),
    supabase.from('briefs').select('day, body').order('day', { ascending: false }).limit(1),
    supabase.from('agent_runs').select('agent, status, summary, started_at').gte('started_at', runsSince).order('started_at', { ascending: false }).limit(200),
  ])

  if (waiting.error) {
    return { available: false, brief: null, waiting: [], inProgress: [], recent: [], runs: [] }
  }

  // Newest run per agent
  const now = Date.now()
  const latest = new Map<string, AgentRunRow>()
  for (const run of (runs.data ?? []) as Omit<AgentRunRow, 'ageHours'>[]) {
    if (!latest.has(run.agent)) {
      latest.set(run.agent, { ...run, ageHours: (now - new Date(run.started_at).getTime()) / 3_600_000 })
    }
  }

  return {
    available: true,
    brief: (brief.data?.[0] as { day: string; body: string } | undefined) ?? null,
    waiting: (waiting.data ?? []) as DecisionRow[],
    inProgress: (inProgress.data ?? []) as DecisionRow[],
    recent: (recent.data ?? []) as DecisionRow[],
    runs: Array.from(latest.values()),
  }
}
