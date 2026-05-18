import { type NextRequest, NextResponse } from 'next/server'

const PROTECTED_PATHS = ['/dashboard', '/memories', '/settings', '/render']
const AUTH_PATHS = ['/login', '/signup']

function isProtected(pathname: string) {
  return PROTECTED_PATHS.some((p) => pathname.startsWith(p))
}

function isAuth(pathname: string) {
  return AUTH_PATHS.some((p) => pathname.startsWith(p))
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Supabase session cookie — populated by Issue #5 Supabase Auth implementation
  const hasSession =
    request.cookies.has('sb-access-token') || request.cookies.has('sb-refresh-token')

  if (isProtected(pathname) && !hasSession) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirectTo', pathname)
    return NextResponse.redirect(loginUrl)
  }

  if (isAuth(pathname) && hasSession) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all paths except:
     * - _next/static, _next/image (Next.js internals)
     * - favicon.ico, sitemap.xml, robots.txt (static assets)
     * - api routes (handled by their own auth guards)
     */
    '/((?!_next/static|_next/image|favicon\\.ico|sitemap\\.xml|robots\\.txt|api/).*)',
  ],
}
