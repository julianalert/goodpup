// Conversion events for Google Ads (tag installed by app/GoogleTag.tsx). Client-only.

import { PRICE_CENTS } from './pricing'

export const GOOGLE_ADS_ID = 'AW-18588135695'
const PURCHASE_SEND_TO = `${GOOGLE_ADS_ID}/CRT9CLaL5LwdEI_iwZ9F`

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

/** What an order came to: the amount in the currency's main unit (27, not 2700). */
export type OrderValue = { amount: number; currency: string }

/**
 * What to report for a checkout: the amount Stripe charged, add-ons included.
 * `null` means nothing is to be reported: no money was taken (a 100%-off code)
 * or Stripe does not know the checkout. When the server cannot answer, the plan's
 * price is reported: a sale with an approximate value beats a sale Google never
 * hears about.
 */
export async function purchaseValue(checkoutId: string): Promise<OrderValue | null> {
  try {
    const res = await fetch(`/api/order-amount?stripe_session_id=${encodeURIComponent(checkoutId)}`)
    if (res.status === 400 || res.status === 404) return null
    if (!res.ok) throw new Error(`order-amount answered ${res.status}`)
    const order: { paid?: unknown; amount?: unknown; currency?: unknown } = await res.json()
    if (order.paid !== true) return null
    if (typeof order.amount !== 'number' || typeof order.currency !== 'string') throw new Error('unreadable answer')
    return { amount: order.amount, currency: order.currency }
  } catch {
    return { amount: PRICE_CENTS / 100, currency: 'USD' }
  }
}

/**
 * Report a purchase, with the amount the buyer actually paid (the plan plus any
 * add-on taken with it). The transaction ID lets Google count an order once even
 * if it is reported again. The buyer's email, when known, goes along for enhanced
 * conversions (the tag hashes it before sending). Returns false when the tag
 * isn't on the page yet (its script is injected after hydration), so the caller
 * can try again.
 */
export function trackPurchaseConversion(transactionId: string, order: OrderValue, email?: string): boolean {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return false
  const normalizedEmail = email?.trim().toLowerCase()
  if (normalizedEmail) window.gtag('set', 'user_data', { email: normalizedEmail })
  window.gtag('event', 'conversion', {
    send_to: PURCHASE_SEND_TO,
    value: order.amount,
    currency: order.currency,
    transaction_id: transactionId,
  })
  return true
}
