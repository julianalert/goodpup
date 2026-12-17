// The agents that run the business, and who reports to whom.
// One entry per agent: the dashboard (app/system), the agents' command line
// (scripts/system/sys.mjs) and the skill files (agents/<slug>/SKILL.md) all use these slugs.
// To add an agent: add it here, write agents/<slug>/SKILL.md, and schedule its task.

export const OWNER = 'owner'

export interface AgentDef {
  slug: string
  /** Short name shown everywhere */
  name: string
  /** One-line job title, in French (the dashboard's language) */
  role: string
  tier: 'direction' | 'specialiste'
  /** Slug of the boss, or 'owner' */
  reportsTo: string
  /** What the agent is for, in French */
  mission: string
  /** When it works, in French */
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
    role: 'Co-CEO, stratégie et pilotage',
    tier: 'direction',
    reportsTo: OWNER,
    mission:
      "Dirige les agents. Lit tous les chiffres et tous les signaux qualitatifs, préside les deux réunions quotidiennes, tranche, et remet chaque soir le rapport complet de la journée.",
    cadence: 'Réunions à 8 h 30 et 18 h 30, rapport du jour après la réunion du soir',
    maxSilenceHours: 20,
    tasks: ['PawCraft · Réunion de direction du matin', 'PawCraft · Réunion de direction du soir'],
  },
  {
    slug: 'cmo',
    name: 'CMO',
    role: 'Growth, revenu et acquisition',
    tier: 'direction',
    reportsTo: 'chief-of-staff',
    mission:
      "Faire plus de revenu que la veille en restant rentable (l'entreprise est bootstrappée). Pilote l'acquisition, la conversion du quiz et les agents marketing.",
    cadence: 'Participe aux deux réunions quotidiennes',
    maxSilenceHours: 20,
    tasks: ['PawCraft · Réunion de direction du matin', 'PawCraft · Réunion de direction du soir'],
  },
  {
    slug: 'cto',
    name: 'CTO',
    role: 'Fiabilité de la plateforme et livraison',
    tier: 'direction',
    reportsTo: 'chief-of-staff',
    mission:
      "S'assure chaque jour que le site fonctionne et que chaque client reçoit ce qu'il a payé : incidents, plans en échec, e-mails, paiement, tâches planifiées.",
    cadence: 'Participe aux deux réunions quotidiennes, contrôle la plateforme avant chacune',
    maxSilenceHours: 20,
    tasks: ['PawCraft · Réunion de direction du matin', 'PawCraft · Réunion de direction du soir'],
  },
  {
    slug: 'seo',
    name: 'SEO / GEO',
    role: 'Croissance organique (Google et moteurs IA)',
    tier: 'specialiste',
    reportsTo: 'cmo',
    mission:
      "Senior SEO, 15 ans de métier. Publie un article par jour, cherche chaque jour de nouvelles opportunités et fait grandir le trafic organique.",
    cadence: 'Chaque jour à 10 h',
    maxSilenceHours: 30,
    tasks: ['PawCraft daily blog post'],
  },
  {
    slug: 'cro',
    name: 'CRO',
    role: "Conversion de l'entonnoir (quiz, commande, paiement)",
    tier: 'specialiste',
    reportsTo: 'cmo',
    mission:
      "Analyse chaque matin l'entonnoir de conversion étape par étape, repère où l'on perd des visiteurs et pourquoi, et recommande quoi travailler en premier. Pour l'instant il recommande, il ne modifie rien.",
    cadence: 'Chaque matin à 7 h 30, avant la réunion de direction',
    maxSilenceHours: 30,
    tasks: ["PawCraft · Analyse de l'entonnoir (CRO)"],
  },
  {
    slug: 'sea',
    name: 'SEA Manager',
    role: 'Google Ads (campagne Search)',
    tier: 'specialiste',
    reportsTo: 'cmo',
    mission:
      "Gère la campagne Google Ads de bout en bout, dans le budget fixé par le propriétaire : mots-clés, annonces, enchères. Objectif : une commande payée à moins de 27 $. Contrôle chaque matin, audit complet le lundi. Une hausse du budget demande une validation ; la remise en route de la campagne reste entre les mains du propriétaire.",
    cadence: 'Audit complet le lundi à 6 h, contrôle les autres jours à 6 h',
    maxSilenceHours: 30,
    tasks: ['PawCraft · Audit Google Ads du lundi (SEA)', 'PawCraft · Contrôle Google Ads du jour (SEA)'],
  },
  {
    slug: 'researcher',
    name: 'Researcher',
    role: 'Recherche utilisateurs et opportunités produit',
    tier: 'specialiste',
    reportsTo: 'chief-of-staff',
    mission:
      "Chaque semaine, une recherche approfondie à partir des besoins réels des utilisateurs : nouvelles opportunités de produit, ce qu'il faut améliorer.",
    cadence: 'Chaque lundi à 14 h',
    maxSilenceHours: 24 * 8,
    tasks: ['PawCraft · Recherche de la semaine'],
  },
]

export const AGENT_SLUGS = AGENTS.map((a) => a.slug)

export function getAgent(slug: string): AgentDef | undefined {
  return AGENTS.find((a) => a.slug === slug)
}

/** Display name of an author or recipient: an agent, the owner, or the slug itself */
export function agentName(slug: string | null | undefined): string {
  if (!slug) return 'Tous'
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

/** French labels for the dashboard */
export const TYPE_LABELS: Record<ItemType, { one: string; many: string }> = {
  report: { one: 'Rapport', many: 'Rapports' },
  meeting: { one: 'Réunion', many: 'Réunions' },
  decision: { one: 'Décision', many: 'Décisions' },
  action: { one: 'Action autonome', many: 'Actions autonomes' },
  recommendation: { one: 'Recommandation', many: 'Recommandations' },
  approval: { one: 'À valider', many: 'Validations' },
  incident: { one: 'Incident', many: 'Incidents' },
  directive: { one: 'Consigne', many: 'Consignes' },
  note: { one: 'Mémoire', many: 'Mémoire' },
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
  logged: 'Consigné',
  pending: 'En attente',
  approved: 'Approuvé',
  rejected: 'Refusé',
  done: 'Fait',
  open: 'Ouvert',
  resolved: 'Résolu',
  dismissed: 'Écarté',
  active: 'Actif',
  archived: 'Archivé',
}

export const PRIORITIES = ['low', 'normal', 'high', 'urgent'] as const
export type Priority = (typeof PRIORITIES)[number]

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Basse',
  normal: 'Normale',
  high: 'Haute',
  urgent: 'Urgente',
}
