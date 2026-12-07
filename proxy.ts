import { NextResponse, type NextRequest } from 'next/server'
import { ADMIN_COOKIE, verifySessionToken } from '@/lib/admin-session'

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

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
  matcher: ['/admin/:path*', '/dogs/:breed/:section'],
}
