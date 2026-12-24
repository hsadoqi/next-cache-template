'use client'

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '@/components/feedback/alert'
import { Button } from '@/components/ui/button'
import { useEffect, useRef } from 'react'
import { EmailLinkForm } from './email-link-form'

/** Replaces the sign-up or sign-in form while the email still needs confirming. */
export function ConfirmEmailStep({
  email,
  title,
  onChangeEmail,
  children,
}: {
  email: string
  title: string
  /** Goes back to the form. Leaving the page doesn't: Next keeps its state. */
  onChangeEmail: () => void
  children: React.ReactNode
}) {
  // The button that had focus is gone. Moving focus here also reads this out.
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => ref.current?.focus(), [])

  return (
    <div className="flex flex-col gap-4">
      <Alert ref={ref} tabIndex={-1} tone="info" className="outline-none">
        <AlertTitle as="h2">{title}</AlertTitle>
        <AlertDescription className="wrap-anywhere">
          {children}
        </AlertDescription>
      </Alert>
      <EmailLinkForm kind="verify" email={email} />
      <Button variant="ghost" onClick={onChangeEmail}>
        Use a different email
      </Button>
    </div>
  )
}
