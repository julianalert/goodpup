// Host and cookie constants for the system dashboard. No Next.js imports, so this
// module is safe in proxy.ts as well as in server components.

/** Session cookie of the dashboard. Signed like the admin's (lib/admin-session.ts), with ADMIN_PASSWORD. */
export const SYSTEM_COOKIE = 'pawcraft_system'

/** Where the dashboard's routes live in the app directory */
export const SYSTEM_PREFIX = '/system'

/** True on system.pawcraftplan.com (and system.localhost in development) */
export function isSystemHost(host: string | null | undefined): boolean {
  return (host ?? '').split(':')[0].toLowerCase().startsWith('system.')
}

/**
 * The host the visitor asked for. Behind a proxy (Vercel), and when Next.js fetches the
 * page a server action redirects to, the Host header is the internal one and the
 * visitor's host travels in X-Forwarded-Host.
 */
export function requestHost(headers: { get(name: string): string | null }): string | null {
  return headers.get('x-forwarded-host')?.split(',')[0].trim() || headers.get('host')
}

/** URL prefix of the dashboard on this host: '' on the system subdomain, '/system' elsewhere */
export function systemBaseFor(host: string | null | undefined): string {
  return isSystemHost(host) ? '' : SYSTEM_PREFIX
}

/** Public address of the dashboard, used in links the agents send (emails, reports) */
export const SYSTEM_URL = 'https://system.pawcraftplan.com'
