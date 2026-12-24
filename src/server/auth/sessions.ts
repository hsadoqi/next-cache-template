import { withNext } from '@/lib/safe-path'
import { headers } from 'next/headers'
import { forbidden, redirect } from 'next/navigation'
import { cache } from 'react'
import 'server-only'
import { auth } from './auth'

export type CurrentUser = {
  id: string
  name: string
  email: string
  role: string
}

// cache() shares one lookup between all components in a render. It keeps
// nothing between requests, so a revoked session stops working straight away.
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await auth.api.getSession({
    headers: await headers(),
    // Pages can't set cookies, so renewing here would extend the database row
    // but not the browser's cookie. <KeepSignedIn /> renews both.
    query: { disableRefresh: true },
  })
  if (!session) return null
  const { id, name, email, role } = session.user
  return { id, name, email, role } // only what the UI needs
})

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser()
  // Someone without a session cookie never gets here: proxy.ts sends them to
  // /signin. So this session ended, and the page says so. x-return-to is also
  // from proxy.ts.
  if (!user) {
    const returnTo = (await headers()).get('x-return-to')
    redirect(withNext('/signin?ended=1', returnTo))
  }
  return user
}

export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser()
  if (user.role !== 'admin') forbidden()
  return user
}

/** How this user can sign in: "credential" is a password, others are providers. */
export async function getSignInMethods() {
  await requireUser()
  const accounts = await auth.api.listUserAccounts({ headers: await headers() })
  return accounts.map(({ id, providerId }) => ({ id, providerId }))
}
