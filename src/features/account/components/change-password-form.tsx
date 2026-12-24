'use client'

import { FieldGroup } from '@/components/ui/field'
import { authClient } from '@/lib/auth-client'
import { Fragment, useState } from 'react'
import { getAuthError } from '../auth-error'
import { checkFilled, checkNewPassword, placeFailure } from '../form-checks'
import { CheckboxField } from './checkbox-field'
import { FormResult } from './form-result'
import { NewPasswordFields } from './new-password-fields'
import { PasswordField } from './password-field'
import { SubmitButton } from './submit-button'
import { useAccountForm } from './use-account-form'

export function ChangePasswordForm() {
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
      const failure = await getAuthError(
        authClient.changePassword({
          currentPassword: String(data.get('currentPassword')),
          newPassword: String(data.get('newPassword')),
          revokeOtherSessions,
        }),
      )
      if (failure) return placeFailure(failure)
      return {
        success: revokeOtherSessions
          ? 'Password changed. Your other devices are signed out.'
          : 'Password changed.',
      }
    },
  })

  return (
    <form {...form.formProps}>
      <FieldGroup>
        <Fragment key={form.successes}>
          <PasswordField
            name="currentPassword"
            label="Current password"
            autoComplete="current-password"
            error={form.errorOf('currentPassword')}
          />
          <NewPasswordFields errorOf={form.errorOf} />
        </Fragment>
        <CheckboxField
          label="Sign out my other devices"
          checked={revokeOtherSessions}
          onCheckedChange={setRevokeOtherSessions}
        />
        <SubmitButton
          className="self-start"
          pending={form.pending}
          pendingLabel="Saving…"
          pendingAnnouncement="Saving your new password"
        >
          Change password
        </SubmitButton>
        <FormResult error={form.error} success={form.success} />
      </FieldGroup>
    </form>
  )
}
