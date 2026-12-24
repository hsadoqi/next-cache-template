'use client'

import { authClient } from '@/lib/auth-client'

// Asks the auth route for the session, which can renew the cookie; pages can't.
// It asks again when the window regains focus.
export function KeepSignedIn() {
  authClient.useSession()
  return null
}
