import { getCurrentUser } from '@/server/auth/sessions'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'

// Put it beside the form, not around it, so the form never waits for it.
//
// Not in proxy.ts: the proxy only sees that a cookie exists. With an expired one
// it would send people to /dashboard, which sends them back.
export function RedirectIfSignedIn() {
  return (
    <Suspense>
      <Check />
    </Suspense>
  )
}

async function Check() {
  if (await getCurrentUser()) redirect('/dashboard')
  return null
}
