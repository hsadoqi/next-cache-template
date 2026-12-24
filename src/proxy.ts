import { getSessionCookie } from 'better-auth/cookies'
import { NextResponse, type NextRequest } from 'next/server'

// Only asks "is there a cookie?", for a quick redirect. It doesn't prove who
// the user is: requireUser() checks that in the page.
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    const { pathname, search } = request.nextUrl
    const signIn = new URL('/signin', request.url)
    signIn.searchParams.set('next', pathname + search)
    return NextResponse.redirect(signIn)
  }
  return NextResponse.next()
}

export const config = {
  // The pages in src/app/(protected)
  matcher: ['/dashboard/:path*', '/account/:path*', '/admin/:path*'],
}
