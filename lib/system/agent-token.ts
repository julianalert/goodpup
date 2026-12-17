// How the agents' command line (scripts/system/sys.mjs) proves who it is to
// /api/system/agent. The agents run in a cloud sandbox that already holds the
// database's service-role key, as this server does, so the token is derived from
// it: nothing more to configure on either side, and the key itself never travels.
// Set SYSTEM_AGENT_TOKEN on both sides to use a separate secret instead.
// Keep this in step with the same few lines in scripts/system/sys.mjs.
//
// The Google Ads bridge script (/api/system/ads-bridge) has its own token, derived
// the same way with another label: it lives in the Google Ads account, and knowing
// it gives neither the agents' token nor the key. Set ADS_BRIDGE_TOKEN to replace it
// (then install the script again: scripts/system/ads-bridge-install.mjs).
import { createHmac, timingSafeEqual } from 'node:crypto'

const LABEL = 'pawcraft-system-agent-v1'
const BRIDGE_LABEL = 'pawcraft-ads-bridge-v1'

function derived(label: string): string | null {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  return key ? createHmac('sha256', key).update(label).digest('hex') : null
}

export function agentToken(): string | null {
  return process.env.SYSTEM_AGENT_TOKEN?.trim() || derived(LABEL)
}

export function bridgeToken(): string | null {
  return process.env.ADS_BRIDGE_TOKEN?.trim() || derived(BRIDGE_LABEL)
}

function carries(authorization: string | null, expected: string | null): boolean {
  const given = authorization?.startsWith('Bearer ') ? authorization.slice(7).trim() : ''
  if (!expected || !given) return false
  const a = Buffer.from(given)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

/** True when the request carries `Authorization: Bearer <the agents' token>` */
export function isAgentRequest(authorization: string | null): boolean {
  return carries(authorization, agentToken())
}

/** True when the request carries `Authorization: Bearer <the bridge script's token>` */
export function isBridgeRequest(authorization: string | null): boolean {
  return carries(authorization, bridgeToken())
}
