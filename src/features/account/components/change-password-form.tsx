'use client'

import { feedbackToast } from '@/components/feedback/toast'
import { FieldGroup } from '@/components/ui/field'
import { authClient } from '@/lib/auth-client'
import { useState } from 'react'
import { getAuthError } from '../auth-error'
import { checkFilled, checkNewPassword, placeFailure } from '../form-checks'
import { AccountDialog, type AccountDialogControls } from './account-dialog'
import { CheckboxField } from './checkbox-field'
import { DialogActions } from './dialog-actions'
import { FormResult } from './form-result'
import { NewPasswordFields } from './new-password-fields'
import { PasswordField } from './password-field'
import { SubmitButton } from './submit-button'
import { useAccountForm } from './use-account-form'
import { UsernameHint } from './username-hint'

export function ChangePasswordDialog({ email }: { email: string }) {
  return (
    <AccountDialog
      trigger="Change password"
      title="Change your password"
      description="Enter your current password, then the new one twice."
    >
      {(dialog) => <ChangePasswordForm email={email} {...dialog} />}
    </AccountDialog>
  )
}

function ChangePasswordForm({
  email,
  close,
  hold,
}: { email: string } & AccountDialogControls) {
  const [revokeOtherSessions, setRevokeOtherSessions] = useState(true)

  const form = useAccountForm({
    validate: (data) => ({
      currentPassword: checkFilled(
        data,
        'currentPassword',
        'Enter your current password.',
      ),
      ...checkNewPassword(data),
    }),
    submit: async (data) => {
      const failure = await hold(
        getAuthError(
          authClient.changePassword({
            currentPassword: String(data.get('currentPassword')),
            newPassword: String(data.get('newPassword')),
            revokeOtherSessions,
          }),
        ),
      )
      if (failure) return placeFailure(failure)
      close()
      feedbackToast.success('Password changed', {
        description: revokeOtherSessions
          ? 'Your other devices are signed out.'
          : undefined,
      })
      return {}
    },
  })

  return (
    <form {...form.formProps}>
      <FieldGroup>
        <UsernameHint email={email} />
        <PasswordField
          name="currentPassword"
          label="Current password"
          autoComplete="current-password"
          error={form.errorOf('currentPassword')}
        />
        <NewPasswordFields errorOf={form.errorOf} />
        <CheckboxField
          label="Sign out my other devices"
          checked={revokeOtherSessions}
          onCheckedChange={setRevokeOtherSessions}
        />
        <FormResult error={form.error} />
        <DialogActions pending={form.pending}>
          <SubmitButton
            pending={form.pending}
            pendingLabel="Saving…"
            pendingAnnouncement="Saving your new password"
          >
            Change password
          </SubmitButton>
        </DialogActions>
      </FieldGroup>
    </form>
  )
}
