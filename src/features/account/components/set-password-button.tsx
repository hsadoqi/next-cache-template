'use client'

import { PendingButton } from '@/components/feedback/pending-button'
import { authClient } from '@/lib/auth-client'
import { useState } from 'react'
import { getAuthError } from '../auth-error'
import { FormResult } from './form-result'

/** For someone who only signs in with a provider and has no password yet. */
export function SetPasswordButton({ email }: { email: string }) {
  const [pending, setPending] = useState(false)
  const [result, setResult] = useState<{ error?: string; success?: string }>({})

  async function send() {
    setPending(true)
    setResult({})
    const failure = await getAuthError(
      authClient.requestPasswordReset({ email, redirectTo: '/reset-password' }),
    )
    setResult(
      failure
        ? { error: failure.message }
        : { success: `We sent a link to ${email}. It works for one hour.` },
    )
    setPending(false)
  }

  return (
    <div className="flex flex-col items-start gap-4">
      <PendingButton
        variant="outline"
        pending={pending}
        pendingLabel="Sending…"
        pendingAnnouncement="Sending the email"
        onClick={send}
      >
        Email me a link
      </PendingButton>
      <FormResult {...result} />
    </div>
  )
}
