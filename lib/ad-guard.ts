// Pure decision logic for the hard stops on ad spend: given the limits, what the
// ads have cost and what they have sold, must every campaign be paused now?
// No I/O here, so every rule below can be tested directly. The hourly ad sync
// (app/api/ads/sync) feeds it and acts on the answer.

/** utm_medium values that mean "a paid click" when utm_source is an ad platform */
export const AD_MEDIUMS = ['cpc', 'ppc', 'paid']

/** Did this visitor arrive on a Google Ads click? (lib/attribution.ts records gclid as google / cpc) */
export function isGoogleAdsVisit(row: { utm_source?: string | null; utm_medium?: string | null }): boolean {
  return row.utm_source === 'google' && AD_MEDIUMS.includes(row.utm_medium ?? '')
}

/**
 * A day's spend may run to twice the daily budget before it counts as a breach:
 * Google itself spends up to 2x on a busy day and evens it out over the month,
 * so anything under that is normal pacing, not a runaway.
 */
export const OVERSPEND_FACTOR = 2

export interface GuardInput {
  /** Today in the ad account's time zone, YYYY-MM-DD */
  today: string
  dailyAdBudgetCents: number
  stopLossCents: number
  /** Total ad spend per day, already converted to US cents */
  spend: { day: string; costCents: number }[]
  /** Day of the latest paid order that came from an ad click; null when there is none */
  lastAdOrderDay: string | null
  /** Day the owner last resumed the ads after a pause; null when never */
  stopLossResetDay: string | null
  /** The latest paid order's plan failed every automatic retry */
  latestOrderPlanFailed: boolean
}

export type BreachCode = 'overspend' | 'stop_loss' | 'delivery'

export interface Breach {
  code: BreachCode
  /** One sentence for the alert and the admin page */
  message: string
  evidence: Record<string, unknown>
}

const usd = (cents: number) => `$${(cents / 100).toFixed(2)}`

/** YYYY-MM-DD strings sort like dates, so the later of two days is the greater string */
function laterDay(a: string | null, b: string | null): string | null {
  if (!a) return b
  if (!b) return a
  return a > b ? a : b
}

/**
 * The rules, in the order they are checked. An empty list means the ads may run.
 *
 * Both "since" days below are exclusive: the stop-loss counts spend from the day
 * AFTER the last ad order (or the last resume). That leaves at most one day of
 * spend uncounted, which the overspend rule still caps.
 */
export function evaluateHardStops(input: GuardInput): Breach[] {
  const breaches: Breach[] = []

  const todaySpend = input.spend
    .filter((s) => s.day === input.today)
    .reduce((sum, s) => sum + s.costCents, 0)
  const overspendLine = input.dailyAdBudgetCents * OVERSPEND_FACTOR
  if (input.dailyAdBudgetCents > 0 && todaySpend >= overspendLine) {
    breaches.push({
      code: 'overspend',
      message: `Today's ad spend is ${usd(todaySpend)}, at least ${OVERSPEND_FACTOR}x the ${usd(input.dailyAdBudgetCents)} daily budget.`,
      evidence: { today: input.today, todaySpendCents: todaySpend, dailyAdBudgetCents: input.dailyAdBudgetCents },
    })
  }

  const since = laterDay(input.lastAdOrderDay, input.stopLossResetDay)
  const spendSince = input.spend
    .filter((s) => (since ? s.day > since : true))
    .reduce((sum, s) => sum + s.costCents, 0)
  if (input.stopLossCents > 0 && spendSince >= input.stopLossCents) {
    breaches.push({
      code: 'stop_loss',
      message: since
        ? `The ads have spent ${usd(spendSince)} since ${since} without a single order, past the ${usd(input.stopLossCents)} stop-loss.`
        : `The ads have spent ${usd(spendSince)} without a single order, past the ${usd(input.stopLossCents)} stop-loss.`,
      evidence: {
        spendSinceCents: spendSince,
        since,
        lastAdOrderDay: input.lastAdOrderDay,
        stopLossResetDay: input.stopLossResetDay,
        stopLossCents: input.stopLossCents,
      },
    })
  }

  if (input.latestOrderPlanFailed) {
    breaches.push({
      code: 'delivery',
      message: 'The latest paid order could not get its plan after every automatic retry. Sending more paid visitors would sell something that is not being delivered.',
      evidence: {},
    })
  }

  return breaches
}
