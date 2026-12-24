import { getSessionCookie } from 'better-auth/cookies'
import { NextResponse, type NextRequest } from 'next/server'

// Only asks "is there a cookie?", for a quick redirect. It doesn't prove who
// the user is: requireUser() checks that in the page.
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  if (!getSessionCookie(request)) {
    const signIn = new URL('/signin', request.url)
    signIn.searchParams.set('next', pathname + search)
    return NextResponse.redirect(signIn)
  }
  // Pages can't see their own address. requireUser() needs it to send people
  // back here after signing in.
  const headers = new Headers(request.headers)
  headers.set('x-return-to', pathname + search)
  return NextResponse.next({ request: { headers } })
}

export const config = {
  // The pages in src/app/(protected)
  matcher: ['/dashboard/:path*', '/account/:path*', '/admin/:path*'],
}
