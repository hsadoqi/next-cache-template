'use client'

import { authClient } from '@/lib/auth-client'
import { withNext } from '@/lib/safe-path'
import { useEffect, useRef } from 'react'

// Asks the auth route for the session, which can renew the cookie; pages can't.
// It asks again when the tab is shown again.
export function KeepSignedIn() {
  const { data, isPending, error } = authClient.useSession()
  const signedIn = Boolean(data)
  const wasSignedIn = useRef(false)

  // The session ended somewhere else, such as a password change on another
  // device. Close the page and say why, as requireUser() does. A full load, so
  // the header and recent pages don't keep showing this user's data.
  // Not on an error: a lost connection says nothing about the session.
  useEffect(() => {
    if (signedIn) wasSignedIn.current = true
    else if (wasSignedIn.current && !isPending && !error) {
      wasSignedIn.current = false
      const { pathname, search } = window.location
      window.location.replace(withNext('/signin?ended=1', pathname + search))
    }
  }, [signedIn, isPending, error])

  return null
}
