'use client'

import { PendingButton } from '@/components/feedback/pending-button'
import { FieldGroup } from '@/components/ui/field'
import { authClient } from '@/lib/auth-client'
import { useActionState } from 'react'
import { getAuthError } from '../auth-error'
import { ConfirmPasswordField, NewPasswordField } from './account-field'
import { FormResult } from './form-result'

export function ResetPasswordForm({ token }: { token: string }) {
  const [error, formAction, pending] = useActionState(
    async (_previous: string | undefined, formData: FormData) => {
      const newPassword = String(formData.get('newPassword'))
      if (newPassword !== formData.get('confirmPassword')) {
        return 'The two passwords don’t match.'
      }
      const failure = await getAuthError(
        authClient.resetPassword({ newPassword, token }),
      )
      if (failure) return failure.message

      // Every session has ended, so load fresh rather than reuse old pages
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign('/signin?reset=done')
    },
    undefined,
  )

  return (
    <form action={formAction}>
      <FieldGroup>
        <NewPasswordField />
        <ConfirmPasswordField />
        <PendingButton
          type="submit"
          pending={pending}
          pendingLabel="Saving…"
          pendingAnnouncement="Saving your new password"
        >
          Save new password
        </PendingButton>
        <FormResult error={error} />
      </FieldGroup>
    </form>
  )
}
