// Once a week: open every page recorded as linking to us and check that the link is
// still there and still followed (lib/system/links.ts). What the agent reports as
// earned is what this finds, not what it remembers.
import { NextRequest, NextResponse } from 'next/server'
import { LinksNotReadyError, verifyWins } from '@/lib/system/links'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret) return true
  return req.headers.get('authorization') === `Bearer ${secret}`
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    return NextResponse.json({ ok: true, checked: await verifyWins() })
  } catch (err) {
    if (err instanceof LinksNotReadyError) return NextResponse.json({ ok: true, skipped: err.message })
    console.error('[cron/links-verify]', err)
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : 'failed' }, { status: 500 })
  }
}
