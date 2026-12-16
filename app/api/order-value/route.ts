import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'

/**
 * GET /api/order-value?stripe_session_id=<cs_...>
 *
 * What a paid checkout actually came to: the plan plus any add-ons taken with it.
 * The success page asks for it so the purchase reported to Google Ads carries the
 * real order total instead of the plan's price, which is what lets Google's
 * bidding tell a $51 order from a $27 one.
 *
 * Answers only for a paid checkout of ours (one that carries our submission ID).
 */
export async function GET(req: NextRequest) {
  const stripeSessionId = req.nextUrl.searchParams.get('stripe_session_id')

  if (!stripeSessionId || !stripeSessionId.startsWith('cs_')) {
    return NextResponse.json({ error: 'Invalid stripe_session_id' }, { status: 400 })
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(stripeSessionId)

    if (session.payment_status !== 'paid' || !session.metadata?.session_id || session.amount_total === null) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    return NextResponse.json({
      value: session.amount_total / 100,
      currency: (session.currency ?? 'usd').toUpperCase(),
    })
  } catch (err) {
    console.error('[api/order-value] Stripe error:', err instanceof Error ? err.message : err)
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
}
