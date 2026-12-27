'use client'

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '@/components/feedback/alert'
import { Button } from '@/components/ui/button'
import { FieldGroup } from '@/components/ui/field'
import { authClient } from '@/lib/auth-client'
import { useEffect, useRef, useState } from 'react'
import { getAuthError } from '../auth-error'
import { checkEmail, checkFilled, placeFailure } from '../form-checks'
import { AccountDialog, type AccountDialogControls } from './account-dialog'
import { AccountField } from './account-field'
import { DialogActions } from './dialog-actions'
import { FormResult } from './form-result'
import { PasswordField } from './password-field'
import { SubmitButton } from './submit-button'
import { useAccountForm } from './use-account-form'
import { UsernameHint } from './username-hint'

type Props = {
  email: string
  /** False for someone who only signs in with a provider: nothing to ask for. */
  hasPassword: boolean
}

export function ChangeEmailDialog(props: Props) {
  return (
    <AccountDialog
      trigger="Change email"
      title="Change your email"
      description="We’ll email your current address a link to approve the change."
    >
      {(dialog) => <ChangeEmailForm {...props} {...dialog} />}
    </AccountDialog>
  )
}

function ChangeEmailForm({
  email,
  hasPassword,
  close,
  hold,
}: Props & AccountDialogControls) {
  const [sent, setSent] = useState(false)

  const form = useAccountForm({
    validate: (data) => ({
      email:
        String(data.get('email')).toLowerCase() === email.toLowerCase()
          ? 'That’s already your email address.'
          : checkEmail(data),
      currentPassword: hasPassword
        ? checkFilled(data, 'currentPassword', 'Enter your current password.')
        : undefined,
    }),
    submit: async (data) => {
      const failure = await hold(
        getAuthError(
          // Not authClient.changeEmail(): it has no place for the password,
          // which our own check on the server wants (password-hooks.ts)
          authClient.$fetch('/change-email', {
            method: 'POST',
            body: {
              newEmail: String(data.get('email')),
              currentPassword: data.get('currentPassword') ?? undefined,
              callbackURL: '/account?notice=email',
            },
          }),
        ),
      )
      if (failure) return placeFailure(failure)
      setSent(true)
      return {}
    },
  })

  if (sent) return <ApprovalSent email={email} onDone={close} />

  return (
    <form {...form.formProps}>
      <FieldGroup>
        <AccountField
          name="email"
          label="New email"
          type="email"
          autoComplete="email"
          error={form.errorOf('email')}
        />
        {hasPassword && (
          <>
            <UsernameHint email={email} />
            <PasswordField
              name="currentPassword"
              label="Current password"
              autoComplete="current-password"
              error={form.errorOf('currentPassword')}
            />
          </>
        )}
        <FormResult error={form.error} />
        <DialogActions pending={form.pending}>
          <SubmitButton
            pending={form.pending}
            pendingLabel="Sending…"
            pendingAnnouncement="Sending the email"
          >
            Change email
          </SubmitButton>
        </DialogActions>
      </FieldGroup>
    </form>
  )
}

function ApprovalSent({
  email,
  onDone,
}: {
  email: string
  onDone: () => void
}) {
  // The button that had focus is gone. Moving it here also reads this out.
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => ref.current?.focus(), [])

  return (
    <>
      <Alert ref={ref} tabIndex={-1} tone="info" className="outline-none">
        <AlertTitle as="h3">Check your email</AlertTitle>
        {/* "If" on purpose: the server doesn't say when the address is taken,
            and sends nothing then */}
        <AlertDescription className="text-foreground text-sm wrap-anywhere">
          If that address isn’t already in use, we sent a link to {email} to
          approve the change. Nothing changes until you open it.
        </AlertDescription>
      </Alert>
      <Button className="h-10 justify-self-end px-4 text-sm" onClick={onDone}>
        Done
      </Button>
    </>
  )
}
