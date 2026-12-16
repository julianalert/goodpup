// The changes an agent may ask the Google Ads script to make, and who may ask.
// Pure: no I/O. The agents' command line (scripts/agents/brain.ts) and the
// morning page (app/admin/today) both validate through here before anything
// is queued, and the script (scripts/google-ads/pawcraft-sync.js) applies them.

export type AdCommandKind =
  | 'add_negative_keyword'
  | 'pause_keyword'
  | 'enable_keyword'
  | 'pause_campaign'
  | 'enable_campaign'
  | 'set_campaign_budget'

/**
 * Who may queue each kind:
 *   auto     an agent, alone: it can only stop spend, and one click undoes it
 *   approval only after the owner approves the decision: it can raise spend
 */
export const AD_COMMAND_LEVEL: Record<AdCommandKind, 'auto' | 'approval'> = {
  add_negative_keyword: 'auto',
  pause_keyword: 'auto',
  pause_campaign: 'auto',
  enable_keyword: 'approval',
  enable_campaign: 'approval',
  set_campaign_budget: 'approval',
}

export const isAdCommandKind = (value: unknown): value is AdCommandKind =>
  typeof value === 'string' && value in AD_COMMAND_LEVEL

const MATCH_TYPES = ['EXACT', 'PHRASE', 'BROAD']
const ID = /^\d{1,20}$/

export interface AdCommand {
  kind: AdCommandKind
  params: Record<string, string | number>
}

const id = (value: unknown): string | null => {
  const s = typeof value === 'number' ? String(value) : typeof value === 'string' ? value.trim() : ''
  return ID.test(s) ? s : null
}

/**
 * Checks a command's shape and returns it cleaned, or says what is wrong.
 * `dailyAdBudgetCents` caps a single campaign's budget: no one campaign may be
 * given more than the whole day's limit.
 */
export function parseAdCommand(
  kind: unknown,
  params: unknown,
  dailyAdBudgetCents: number,
): { ok: true; command: AdCommand } | { ok: false; error: string } {
  if (!isAdCommandKind(kind)) return { ok: false, error: `Unknown command kind: ${String(kind)}` }
  const p = (params && typeof params === 'object' ? params : {}) as Record<string, unknown>

  const campaignId = id(p.campaignId)

  switch (kind) {
    case 'add_negative_keyword': {
      const text = typeof p.text === 'string' ? p.text.trim().toLowerCase().replace(/["[\]]/g, '') : ''
      const matchType = typeof p.matchType === 'string' ? p.matchType.toUpperCase() : 'PHRASE'
      if (!campaignId) return { ok: false, error: 'campaignId is required' }
      if (!text || text.length > 80) return { ok: false, error: 'text is required (80 characters at most)' }
      if (!MATCH_TYPES.includes(matchType)) return { ok: false, error: 'matchType must be EXACT, PHRASE or BROAD' }
      return { ok: true, command: { kind, params: { campaignId, text, matchType } } }
    }
    case 'pause_keyword':
    case 'enable_keyword': {
      const adGroupId = id(p.adGroupId)
      const keywordId = id(p.keywordId)
      if (!adGroupId || !keywordId) return { ok: false, error: 'adGroupId and keywordId are required' }
      return { ok: true, command: { kind, params: { adGroupId, keywordId } } }
    }
    case 'pause_campaign':
    case 'enable_campaign': {
      if (!campaignId) return { ok: false, error: 'campaignId is required' }
      return { ok: true, command: { kind, params: { campaignId } } }
    }
    case 'set_campaign_budget': {
      const amountCents = typeof p.amountCents === 'number' ? Math.round(p.amountCents) : NaN
      if (!campaignId) return { ok: false, error: 'campaignId is required' }
      if (!Number.isFinite(amountCents) || amountCents < 100) return { ok: false, error: 'amountCents must be at least 100' }
      if (amountCents > dailyAdBudgetCents) {
        return { ok: false, error: `amountCents is above the daily limit of ${dailyAdBudgetCents}. Raising the limit is the owner's call.` }
      }
      return { ok: true, command: { kind, params: { campaignId, amountCents } } }
    }
  }
}
