import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'

/**
 * GET /api/order-amount?stripe_session_id=<cs_...>
 *
 * What Stripe actually charged for a checkout: the plan plus any add-on taken
 * with it, minus a promotion code. The success page asks for it before it
 * reports the order to an ads platform, so the reported value is the real one
 * and an order that cost nothing (a 100%-off code) is not reported as a sale.
 *
 * `paid` is true only when money was taken. The amount is in the currency's
 * main unit (dollars, not cents).
 */
export async function GET(req: NextRequest) {
  const stripeSessionId = req.nextUrl.searchParams.get('stripe_session_id')

  if (!stripeSessionId || !stripeSessionId.startsWith('cs_')) {
    return NextResponse.json({ error: 'Invalid stripe_session_id' }, { status: 400 })
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(stripeSessionId)

    // The Stripe account holds other products' checkouts too: answer only for a
    // plan order of this site (same test as the dashboard's metrics). An add-on
    // unlocked later from the training space is not a plan order.
    const ours =
      Boolean(session.metadata?.session_id) &&
      session.metadata?.kind !== 'addon' &&
      /pawcraft/i.test(session.success_url ?? '')
    if (!ours) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const cents = session.amount_total ?? 0
    return NextResponse.json({
      paid: session.payment_status === 'paid' && cents > 0,
      amount: cents / 100,
      currency: (session.currency ?? 'usd').toUpperCase(),
    })
  } catch (err) {
    // An ID Stripe does not know is the caller's mistake; anything else is ours
    const unknown = (err as { statusCode?: number })?.statusCode === 404
    if (!unknown) console.error('[api/order-amount] Stripe error:', err)
    return NextResponse.json({ error: unknown ? 'Not found' : 'Server error' }, { status: unknown ? 404 : 500 })
  }
}
