// The agents' door into the system: one command of their command line
// (scripts/system/sys.mjs) per request. They run in a cloud sandbox; the keys to
// the database, Stripe and Resend stay here.
import { NextResponse, type NextRequest } from 'next/server'
import { isAgentRequest } from '@/lib/system/agent-token'
import { CommandError, runCommand } from '@/lib/system/commands'
import { SystemNotReadyError } from '@/lib/system/store'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function POST(request: NextRequest) {
  if (!isAgentRequest(request.headers.get('authorization'))) {
    return NextResponse.json({ ok: false, error: 'not authorized' }, { status: 401 })
  }

  let body: { command?: unknown; args?: unknown; input?: unknown }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'the request body is not JSON' }, { status: 400 })
  }
  const command = typeof body.command === 'string' ? body.command : ''
  const args = Array.isArray(body.args) ? body.args.filter((a): a is string => typeof a === 'string') : []

  try {
    const result = await runCommand(command, args, body.input)
    return NextResponse.json({ ok: true, ...result })
  } catch (err) {
    if (err instanceof CommandError) return NextResponse.json({ ok: false, error: err.message }, { status: 400 })
    if (err instanceof SystemNotReadyError) return NextResponse.json({ ok: false, error: err.message }, { status: 503 })
    console.error('[system/agent]', command, err)
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : 'the command failed' }, { status: 500 })
  }
}
