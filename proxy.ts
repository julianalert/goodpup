import { NextResponse, type NextRequest } from 'next/server'
import { ADMIN_COOKIE, verifySessionToken } from '@/lib/admin-session'
import { SYSTEM_COOKIE, SYSTEM_PREFIX, isSystemHost, requestHost } from '@/lib/system/host'

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // The agent system: the whole system.pawcraftplan.com host, and /system on any other
  if (isSystemHost(requestHost(request.headers))) return systemProxy(request, true)
  if (pathname === SYSTEM_PREFIX || pathname.startsWith(`${SYSTEM_PREFIX}/`)) return systemProxy(request, false)

  if (pathname.startsWith('/dogs/')) return redirectBreedSubpage(request)

  // First line of defence for /admin: redirect anonymous requests to the login
  // page before anything renders. Every admin page also calls requireAdmin().
  if (pathname === '/admin/login') {
    return NextResponse.next()
  }

  const token = request.cookies.get(ADMIN_COOKIE)?.value
  if (await verifySessionToken(token, process.env.ADMIN_PASSWORD)) {
    return NextResponse.next()
  }

  const loginUrl = request.nextUrl.clone()
  loginUrl.pathname = '/admin/login'
  loginUrl.search = ''
  return NextResponse.redirect(loginUrl)
}

// The system dashboard lives in app/system. On system.pawcraftplan.com it is served
// from the root: /inbox there is app/system/inbox, and nothing else of the site is
// reachable on that host. Anonymous requests go to the login page; every page also
// calls requireSystem().
async function systemProxy(request: NextRequest, onSystemHost: boolean) {
  const { pathname } = request.nextUrl
  const hasPrefix = pathname === SYSTEM_PREFIX || pathname.startsWith(`${SYSTEM_PREFIX}/`)

  // On the subdomain the prefix is not part of the URL: /system/inbox → /inbox
  if (onSystemHost && hasPrefix) {
    const clean = request.nextUrl.clone()
    clean.pathname = pathname.slice(SYSTEM_PREFIX.length) || '/'
    return NextResponse.redirect(clean)
  }

  // The path inside the dashboard, whatever the host: '/', '/login', '/inbox'…
  const inner = onSystemHost ? pathname : pathname.slice(SYSTEM_PREFIX.length) || '/'
  const base = onSystemHost ? '' : SYSTEM_PREFIX

  if (inner !== '/login') {
    const token = request.cookies.get(SYSTEM_COOKIE)?.value
    if (!(await verifySessionToken(token, process.env.ADMIN_PASSWORD))) {
      const loginUrl = request.nextUrl.clone()
      loginUrl.pathname = `${base}/login`
      loginUrl.search = ''
      return NextResponse.redirect(loginUrl)
    }
  }

  let response: NextResponse
  if (onSystemHost) {
    const target = request.nextUrl.clone()
    target.pathname = inner === '/' ? SYSTEM_PREFIX : `${SYSTEM_PREFIX}${inner}`
    response = NextResponse.rewrite(target)
  } else {
    response = NextResponse.next()
  }
  // Private area: tell crawlers to stay out even if a link leaks
  response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive')
  return response
}

// Each breed is one page now. Its old sub-pages (/dogs/pug/training, /dogs/pug/problems,
// /dogs/pug/daily-life) and breed × problem pages (/dogs/pug/barking) moved into it as tabs
// and sections, so send them permanently to the matching anchor: /dogs/pug#barking.
// The old problem pages (/dogs/problems/barking) became sections of /dogs: /dogs#barking.
function redirectBreedSubpage(request: NextRequest) {
  const [, , breed, section] = request.nextUrl.pathname.split('/')
  if (!breed || !section) return NextResponse.next()

  const url = request.nextUrl.clone()
  url.pathname = breed === 'problems' ? '/dogs' : `/dogs/${breed}`
  url.hash = section
  return NextResponse.redirect(url, 308)
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/dogs/:breed/:section',
    '/system/:path*',
    // Every page of the system subdomain (not its assets or API routes)
    {
      source: '/((?!_next/|api/|.*\\.[a-z0-9]+$).*)',
      has: [{ type: 'host', value: 'system\\..*' }],
    },
    // The same, when the visitor's host arrives in X-Forwarded-Host (see requestHost)
    {
      source: '/((?!_next/|api/|.*\\.[a-z0-9]+$).*)',
      has: [{ type: 'header', key: 'x-forwarded-host', value: 'system\\..*' }],
    },
  ],
}
