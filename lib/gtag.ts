// Conversion events for Google Ads (tag installed by app/GoogleTag.tsx). Client-only.

import { PRICE_CENTS } from './pricing'

export const GOOGLE_ADS_ID = 'AW-18588135695'
const PURCHASE_SEND_TO = `${GOOGLE_ADS_ID}/CRT9CLaL5LwdEI_iwZ9F`

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

/**
 * Report a purchase. The transaction ID lets Google count an order once even if
 * it is reported again. The buyer's email, when known, goes along for enhanced
 * conversions (the tag hashes it before sending). `order` is what the checkout
 * actually came to, add-ons included (see app/api/order-value); without it the
 * plan's own price is reported. Returns false when the tag isn't on the page yet
 * (its script is injected after hydration), so the caller can try again.
 */
export function trackPurchaseConversion(
  transactionId: string,
  email?: string,
  order?: { value: number; currency: string },
): boolean {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return false
  const normalizedEmail = email?.trim().toLowerCase()
  if (normalizedEmail) window.gtag('set', 'user_data', { email: normalizedEmail })
  window.gtag('event', 'conversion', {
    send_to: PURCHASE_SEND_TO,
    value: order?.value ?? PRICE_CENTS / 100,
    currency: order?.currency ?? 'USD',
    transaction_id: transactionId,
  })
  return true
}
