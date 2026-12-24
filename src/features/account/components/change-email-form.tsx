'use client'

import { PendingButton } from '@/components/feedback/pending-button'
import { FieldGroup } from '@/components/ui/field'
import { authClient } from '@/lib/auth-client'
import { useActionState } from 'react'
import { getAuthError } from '../auth-error'
import { AccountField } from './account-field'
import { FormResult } from './form-result'

type FormState = { newEmail?: string; error?: string; sent?: boolean }

export function ChangeEmailForm({ email }: { email: string }) {
  const [state, formAction, pending] = useActionState(
    async (_previous: FormState, formData: FormData): Promise<FormState> => {
      const newEmail = String(formData.get('newEmail'))
      if (newEmail.toLowerCase() === email.toLowerCase()) {
        return { newEmail, error: 'That’s already your email address.' }
      }
      const failure = await getAuthError(
        authClient.changeEmail({
          newEmail,
          callbackURL: '/account?notice=email',
        }),
      )
      return failure
        ? { newEmail, error: failure.message }
        : { newEmail, sent: true }
    },
    {},
  )

  return (
    <form action={formAction}>
      <FieldGroup>
        <AccountField
          name="newEmail"
          label="New email"
          type="email"
          autoComplete="email"
          defaultValue={state.newEmail}
        />
        <PendingButton
          type="submit"
          className="self-start"
          pending={pending}
          pendingLabel="Sending…"
          pendingAnnouncement="Sending the email"
        >
          Change email
        </PendingButton>
        <FormResult
          error={state.error}
          success={
            // "If" on purpose: the server doesn't say when the address is taken,
            // and sends nothing then
            state.sent
              ? `If that address isn’t already in use, we sent a link to ${email} to approve the change. Nothing changes until you open it.`
              : undefined
          }
        />
      </FieldGroup>
    </form>
  )
}
