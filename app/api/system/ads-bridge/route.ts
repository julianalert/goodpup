// The door for the Google Ads bridge: the script that runs inside the Google Ads
// account (scripts/system/google-ads-bridge.js), every hour. GET gives it what to
// read and which changes to apply; POST takes back what it read and what it did.
// The agents never call this: they read the result with `sys.mjs ads`.
import { NextResponse, type NextRequest } from 'next/server'
import { isBridgeRequest } from '@/lib/system/agent-token'
import { AdsError, bridgePlan, receiveBridgeReport } from '@/lib/system/ads'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const refused = () => NextResponse.json({ ok: false, error: 'not authorized' }, { status: 401 })

export async function GET(request: NextRequest) {
  if (!isBridgeRequest(request.headers.get('authorization'))) return refused()
  try {
    return NextResponse.json({ ok: true, ...(await bridgePlan()) })
  } catch (err) {
    console.error('[system/ads-bridge] plan', err)
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : 'the plan could not be built' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  if (!isBridgeRequest(request.headers.get('authorization'))) return refused()
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'the request body is not JSON' }, { status: 400 })
  }
  try {
    return NextResponse.json({ ok: true, ...(await receiveBridgeReport(body)) })
  } catch (err) {
    if (err instanceof AdsError) return NextResponse.json({ ok: false, error: err.message }, { status: 400 })
    console.error('[system/ads-bridge] report', err)
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : 'the report could not be stored' }, { status: 500 })
  }
}
