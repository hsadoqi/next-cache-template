import { safePath } from '@/lib/safe-path'
import { getCurrentUser } from '@/server/auth/sessions'
import type { Route } from 'next'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'

type Props = { searchParams: Promise<{ next?: string | string[] }> }

// Put it beside the form, not around it, so the form never waits for it.
//
// Not in proxy.ts: the proxy only sees that a cookie exists. With an expired one
// it would send people to /dashboard, which sends them back.
export function RedirectIfSignedIn({ searchParams }: Props) {
  return (
    <Suspense>
      <Check searchParams={searchParams} />
    </Suspense>
  )
}

async function Check({ searchParams }: Props) {
  if (!(await getCurrentUser())) return null
  redirect(safePath((await searchParams).next) as Route)
}
