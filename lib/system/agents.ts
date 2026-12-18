// The agents that run the business, and who reports to whom.
// One entry per agent: the dashboard (app/system), the agents' command line
// (scripts/system/sys.mjs) and the skill files (agents/<slug>/SKILL.md) all use these slugs.
// To add an agent: add it here, write agents/<slug>/SKILL.md, and schedule its task.

export const OWNER = 'owner'

export interface AgentDef {
  slug: string
  /** Short name shown everywhere */
  name: string
  /** One-line job title */
  role: string
  tier: 'direction' | 'specialiste'
  /** Slug of the boss, or 'owner' */
  reportsTo: string
  /** What the agent is for */
  mission: string
  /** When it works */
  cadence: string
  /** Hours without any item after which the dashboard calls the agent late */
  maxSilenceHours: number
  /** Cloud scheduled tasks (claude.ai/code/routines) that run this agent */
  tasks: string[]
}

export const AGENTS: AgentDef[] = [
  {
    slug: 'chief-of-staff',
    name: 'Chief of Staff',
    role: 'Co-CEO, strategy and steering',
    tier: 'direction',
    reportsTo: OWNER,
    mission:
      'Leads the agents. Reads every figure and every qualitative signal, chairs the two daily meetings, settles questions, and hands in the full report of the day every evening.',
    cadence: 'Meetings at 8:30 and 18:30, daily report after the evening meeting',
    maxSilenceHours: 20,
    tasks: ['PawCraft · Morning leadership meeting', 'PawCraft · Evening leadership meeting'],
  },
  {
    slug: 'cmo',
    name: 'CMO',
    role: 'Growth, revenue and acquisition',
    tier: 'direction',
    reportsTo: 'chief-of-staff',
    mission:
      'Make more revenue than the day before while staying profitable (the company is bootstrapped). Runs acquisition, quiz conversion and the marketing agents.',
    cadence: 'Takes part in the two daily meetings',
    maxSilenceHours: 20,
    tasks: ['PawCraft · Morning leadership meeting', 'PawCraft · Evening leadership meeting'],
  },
  {
    slug: 'cto',
    name: 'CTO',
    role: 'Platform reliability and delivery',
    tier: 'direction',
    reportsTo: 'chief-of-staff',
    mission:
      'Makes sure every day that the site works and that every customer gets what they paid for: incidents, failed plans, emails, payment, scheduled tasks.',
    cadence: 'Takes part in the two daily meetings, checks the platform before each',
    maxSilenceHours: 20,
    tasks: ['PawCraft · Morning leadership meeting', 'PawCraft · Evening leadership meeting'],
  },
  {
    slug: 'seo',
    name: 'SEO / GEO',
    role: 'Organic growth (Google and AI engines)',
    tier: 'specialiste',
    reportsTo: 'cmo',
    mission:
      'Senior SEO, 15 years in the trade. Publishes one post a day, looks for new opportunities every day and grows organic traffic.',
    cadence: 'Every day at 10:00',
    maxSilenceHours: 30,
    tasks: ['PawCraft daily blog post'],
  },
  {
    slug: 'cro',
    name: 'CRO',
    role: 'Funnel conversion (quiz, order, payment)',
    tier: 'specialiste',
    reportsTo: 'cmo',
    mission:
      'Analyses the conversion funnel step by step every morning, finds where visitors are lost and why, and recommends what to work on first. For now it recommends; it changes nothing.',
    cadence: 'Every morning at 7:30, before the leadership meeting',
    maxSilenceHours: 30,
    tasks: ['PawCraft · Funnel analysis (CRO)'],
  },
  {
    slug: 'sea',
    name: 'SEA Manager',
    role: 'Google Ads (Search campaign)',
    tier: 'specialiste',
    reportsTo: 'cmo',
    mission:
      "Runs the Google Ads campaign end to end, within the budget the owner set: keywords, ads, bids. Goal: a paid order for under $27. A check every morning, a full audit on Mondays. A budget increase needs approval; switching the campaign back on stays in the owner's hands.",
    cadence: 'Full audit on Monday at 6:00, a check on the other days at 6:00',
    maxSilenceHours: 30,
    tasks: ['PawCraft · Monday Google Ads audit (SEA)', 'PawCraft · Daily Google Ads check (SEA)'],
  },
  {
    slug: 'shorts',
    name: 'Short Form Producer',
    role: 'TikTok and Instagram Reels',
    tier: 'specialiste',
    reportsTo: 'cmo',
    mission:
      "Makes one short vertical clip every day and gets it seen: studies what travels in the dog niche each week, writes the hook, the on-screen text and a caption per platform, builds the clip, and reviews every Sunday what worked. The first 7 clips need the owner's approval; posting stays by hand until a posting service is chosen.",
    cadence: 'Trend study on Monday at 3:30, one clip every day at 5:00, weekly review on Sunday at 17:00',
    maxSilenceHours: 30,
    tasks: [
      'PawCraft · Monday trend study (Shorts)',
      'PawCraft · Daily short-form clip (Shorts)',
      'PawCraft · Sunday short-form review (Shorts)',
    ],
  },
  {
    slug: 'links',
    name: 'Link Builder',
    role: 'Links and mentions from other sites',
    tier: 'specialiste',
    reportsTo: 'cmo',
    mission:
      "Earns links and mentions from sites that dog owners already trust: finds the pages, writes to their editors from the outreach mailbox, fills in the listings that need no account, follows up twice at most, and records only the links the site itself found on the page. The limits are held by the site; the owner reviews the first 10 emails and can pause everything.",
    cadence: 'Every day at 11:30; the weekly review on Monday',
    maxSilenceHours: 30,
    tasks: ['PawCraft · Daily link building (Links)'],
  },
  {
    slug: 'researcher',
    name: 'Researcher',
    role: 'User research and product opportunities',
    tier: 'specialiste',
    reportsTo: 'chief-of-staff',
    mission:
      'Every week, an in-depth study built on the real needs of users: new product opportunities, what to improve.',
    cadence: 'Every Monday at 14:00',
    maxSilenceHours: 24 * 8,
    tasks: ['PawCraft · Weekly research'],
  },
]

export const AGENT_SLUGS = AGENTS.map((a) => a.slug)

export function getAgent(slug: string): AgentDef | undefined {
  return AGENTS.find((a) => a.slug === slug)
}

/** Display name of an author or recipient: an agent, the owner, or the slug itself */
export function agentName(slug: string | null | undefined): string {
  if (!slug) return 'All'
  if (slug === OWNER) return 'Julien'
  return getAgent(slug)?.name ?? slug
}

export function directReports(slug: string): AgentDef[] {
  return AGENTS.filter((a) => a.reportsTo === slug)
}

// ── Item vocabulary ────────────────────────────────────────────────────────

export const ITEM_TYPES = [
  'report',
  'meeting',
  'decision',
  'action',
  'recommendation',
  'approval',
  'incident',
  'directive',
  'note',
] as const

export type ItemType = (typeof ITEM_TYPES)[number]

export function isItemType(value: unknown): value is ItemType {
  return typeof value === 'string' && (ITEM_TYPES as readonly string[]).includes(value)
}

/** Labels for the dashboard */
export const TYPE_LABELS: Record<ItemType, { one: string; many: string }> = {
  report: { one: 'Report', many: 'Reports' },
  meeting: { one: 'Meeting', many: 'Meetings' },
  decision: { one: 'Decision', many: 'Decisions' },
  action: { one: 'Autonomous action', many: 'Autonomous actions' },
  recommendation: { one: 'Recommendation', many: 'Recommendations' },
  approval: { one: 'For review', many: 'Approvals' },
  incident: { one: 'Incident', many: 'Incidents' },
  directive: { one: 'Directive', many: 'Directives' },
  note: { one: 'Memory', many: 'Memory' },
}

/** The status a new item of each type starts with */
export const DEFAULT_STATUS: Record<ItemType, string> = {
  report: 'logged',
  meeting: 'logged',
  decision: 'logged',
  action: 'logged',
  recommendation: 'open',
  approval: 'pending',
  incident: 'open',
  directive: 'open',
  note: 'active',
}

/** Every status an item of each type may take */
export const ALLOWED_STATUS: Record<ItemType, string[]> = {
  report: ['logged'],
  meeting: ['logged'],
  decision: ['logged'],
  action: ['logged'],
  recommendation: ['open', 'done', 'dismissed'],
  approval: ['pending', 'approved', 'rejected', 'done'],
  incident: ['open', 'resolved'],
  directive: ['open', 'done'],
  note: ['active', 'archived'],
}

export const STATUS_LABELS: Record<string, string> = {
  logged: 'Logged',
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  done: 'Done',
  open: 'Open',
  resolved: 'Resolved',
  dismissed: 'Dismissed',
  active: 'Active',
  archived: 'Archived',
}

export const PRIORITIES = ['low', 'normal', 'high', 'urgent'] as const
export type Priority = (typeof PRIORITIES)[number]

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Low',
  normal: 'Normal',
  high: 'High',
  urgent: 'Urgent',
}
