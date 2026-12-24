'use client'

import { FieldGroup } from '@/components/ui/field'
import { authClient } from '@/lib/auth-client'
import { currentNext, withNext } from '@/lib/safe-path'
import { getAuthError } from '../auth-error'
import { checkNewPassword, placeFailure } from '../form-checks'
import { FormResult } from './form-result'
import { NewPasswordFields } from './new-password-fields'
import { SubmitButton } from './submit-button'
import { useAccountForm } from './use-account-form'

export function ResetPasswordForm({ token }: { token: string }) {
  const form = useAccountForm({
    validate: checkNewPassword,
    submit: async (data) => {
      const failure = await getAuthError(
        authClient.resetPassword({
          newPassword: String(data.get('newPassword')),
          token,
        }),
      )
      if (failure) return placeFailure(failure)

      // Every session has ended, so load fresh rather than reuse old pages
      window.location.assign(withNext('/signin?reset=done', currentNext()))
      return { leaving: true }
    },
  })

  return (
    <form {...form.formProps}>
      <FieldGroup>
        <NewPasswordFields errorOf={form.errorOf} />
        <SubmitButton
          pending={form.pending}
          pendingLabel="Saving…"
          pendingAnnouncement="Saving your new password"
        >
          Save new password
        </SubmitButton>
        <FormResult error={form.error} />
      </FieldGroup>
    </form>
  )
}
