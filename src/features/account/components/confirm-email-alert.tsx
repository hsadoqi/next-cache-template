'use client'

import {
  Alert,
  AlertActions,
  AlertDescription,
  AlertTitle,
} from '@/components/feedback/alert'
import { FieldFeedback } from '@/components/feedback/field-feedback'
import { PendingButton } from '@/components/feedback/pending-button'
import { useEffect, useRef, useState } from 'react'
import { getAuthError } from '../auth-error'
import {
  CONFIRMATION_LINK_SENT,
  sendConfirmationLink,
} from '../confirmation-link'

/** On sign-up and sign-in, while the email needs confirming. */
export function ConfirmEmailAlert({
  email,
  title,
  children,
  action,
}: {
  email: string
  title: string
  children: React.ReactNode
  /** Another button, beside Resend link. */
  action?: React.ReactNode
}) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string>()
  const [sent, setSent] = useState(false)

  // Moving focus here reads it out, and scrolls to it on a small screen
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => ref.current?.focus(), [])

  async function resend() {
    setPending(true)
    setError(undefined)
    setSent(false)
    const failure = await getAuthError(sendConfirmationLink(email))
    setError(failure?.message)
    setSent(!failure)
    setPending(false)
  }

  return (
    <Alert ref={ref} tabIndex={-1} tone="info" className="outline-none">
      <AlertTitle as="h2">{title}</AlertTitle>
      <AlertDescription className="text-foreground text-sm wrap-anywhere">
        {children}
      </AlertDescription>
      <AlertDescription>
        Nothing there? Look in your spam folder, or send it again.
      </AlertDescription>
      <AlertActions>
        <PendingButton
          type="button"
          variant="outline"
          size="lg"
          pending={pending}
          pendingLabel="Sending…"
          pendingAnnouncement="Sending the email"
          onClick={resend}
        >
          Resend link
        </PendingButton>
        {action}
      </AlertActions>
      <FieldFeedback role="alert" message={error} />
      <FieldFeedback
        role="status"
        tone="success"
        message={sent && CONFIRMATION_LINK_SENT}
      />
    </Alert>
  )
}
