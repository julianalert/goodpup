// The Link Builder's mailbox, every 15 minutes: read the answers that belong to a
// prospect, then send a few of the emails that are queued (lib/system/links.ts).
// Emails leave two at a time, so that a day's batch is spread over the working hours.
import { NextRequest, NextResponse } from 'next/server'
import { LinksNotReadyError, pullReplies, sendQueued } from '@/lib/system/links'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

// Vercel Cron sends `Authorization: Bearer <CRON_SECRET>`. In local development
// (CRON_SECRET unset) the check is skipped.
function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret) return true
  return req.headers.get('authorization') === `Bearer ${secret}`
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const read = await pullReplies()
    const sent = await sendQueued(2)
    return NextResponse.json({ ok: true, read, sent })
  } catch (err) {
    // Before migration 013 there is nothing to do, and nothing wrong
    if (err instanceof LinksNotReadyError) return NextResponse.json({ ok: true, skipped: err.message })
    console.error('[cron/links-mail]', err)
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : 'failed' }, { status: 500 })
  }
}
