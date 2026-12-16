// How the agents' command line (scripts/system/sys.mjs) proves who it is to
// /api/system/agent. The agents run in a cloud sandbox that already holds the
// database's service-role key, as this server does, so the token is derived from
// it: nothing more to configure on either side, and the key itself never travels.
// Set SYSTEM_AGENT_TOKEN on both sides to use a separate secret instead.
// Keep this in step with the same few lines in scripts/system/sys.mjs.
import { createHmac, timingSafeEqual } from 'node:crypto'

const LABEL = 'pawcraft-system-agent-v1'

export function agentToken(): string | null {
  const own = process.env.SYSTEM_AGENT_TOKEN?.trim()
  if (own) return own
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  return key ? createHmac('sha256', key).update(LABEL).digest('hex') : null
}

/** True when the request carries `Authorization: Bearer <token>` */
export function isAgentRequest(authorization: string | null): boolean {
  const expected = agentToken()
  const given = authorization?.startsWith('Bearer ') ? authorization.slice(7).trim() : ''
  if (!expected || !given) return false
  const a = Buffer.from(given)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}
