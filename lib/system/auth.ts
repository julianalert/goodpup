// Server-only helpers for the system dashboard (app/system). Do not import from
// proxy.ts or client components: proxy.ts uses lib/system/host.ts instead.
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifySessionToken } from '../admin-session'
import { SYSTEM_COOKIE, requestHost, systemBaseFor } from './host'

/**
 * The URL prefix of the dashboard for the current request: '' on
 * system.pawcraftplan.com (the proxy rewrites / to /system), '/system' on any
 * other host (localhost, the main domain).
 */
export async function systemBase(): Promise<string> {
  return systemBaseFor(requestHost(await headers()))
}

/** Build a dashboard link: path('/inbox') → '/inbox' or '/system/inbox' */
export function systemPath(base: string, path: string): string {
  if (path === '/' || path === '') return base || '/'
  return `${base}${path}`
}

export async function isSystemAuthenticated(): Promise<boolean> {
  const token = (await cookies()).get(SYSTEM_COOKIE)?.value
  return verifySessionToken(token, process.env.ADMIN_PASSWORD)
}

/**
 * Call at the top of every dashboard page and server action. proxy.ts also guards
 * the area, but this check is the one that actually protects the data.
 * Returns the URL prefix, since every page needs it for its links.
 */
export async function requireSystem(): Promise<string> {
  const base = await systemBase()
  if (!(await isSystemAuthenticated())) redirect(systemPath(base, '/login'))
  return base
}
