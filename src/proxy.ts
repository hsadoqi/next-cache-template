import { getSessionCookie } from 'better-auth/cookies'
import { NextResponse, type NextRequest } from 'next/server'

// Only asks "is there a cookie?", for a quick redirect. It doesn't prove who
// the user is: src/server/dal checks that next to the data.
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    const { pathname, search } = request.nextUrl
    const signIn = new URL('/sign-in', request.url)
    signIn.searchParams.set('next', pathname + search)
    return NextResponse.redirect(signIn)
  }
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/tasks/:path*',
    '/admin/:path*',
    '/account/:path*',
  ],
}
