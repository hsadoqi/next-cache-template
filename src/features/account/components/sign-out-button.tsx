'use client'

import { feedbackToast } from '@/components/feedback/toast'
import { Button } from '@/components/ui/button'
import { authClient } from '@/lib/auth-client'
import { useState } from 'react'
import { getAuthError } from '../auth-error'

export function SignOutButton() {
  const [pending, setPending] = useState(false)

  async function signOut() {
    setPending(true)
    const error = await getAuthError(authClient.signOut())
    if (error) {
      setPending(false)
      feedbackToast.error('Couldn’t sign out', { description: error })
      return
    }
    // Full load: Next keeps recent pages in the browser, and those still show
    // this user's data
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign('/sign-in')
  }

  return (
    <Button variant="outline" loading={pending} onClick={signOut}>
      Sign out
    </Button>
  )
}
