'use client'

import { PendingButton } from '@/components/feedback/pending-button'
import { FieldGroup } from '@/components/ui/field'
import { authClient } from '@/lib/auth-client'
import { useActionState, useState } from 'react'
import { getAuthError } from '../auth-error'
import {
  AccountField,
  ConfirmPasswordField,
  NewPasswordField,
} from './account-field'
import { CheckboxField } from './checkbox-field'
import { FormResult } from './form-result'

type FormState = { error?: string; success?: string }

export function ChangePasswordForm() {
  const [revokeOtherSessions, setRevokeOtherSessions] = useState(true)

  const [state, formAction, pending] = useActionState(
    async (_previous: FormState, formData: FormData): Promise<FormState> => {
      const newPassword = String(formData.get('newPassword'))
      if (newPassword !== formData.get('confirmPassword')) {
        return { error: 'The two new passwords don’t match.' }
      }
      const failure = await getAuthError(
        authClient.changePassword({
          currentPassword: String(formData.get('currentPassword')),
          newPassword,
          revokeOtherSessions,
        }),
      )
      if (failure) return { error: failure.message }
      return {
        success: revokeOtherSessions
          ? 'Password changed. Your other devices are signed out.'
          : 'Password changed.',
      }
    },
    {},
  )

  return (
    <form action={formAction}>
      <FieldGroup>
        <AccountField
          name="currentPassword"
          label="Current password"
          type="password"
          autoComplete="current-password"
        />
        <NewPasswordField />
        <ConfirmPasswordField />
        <CheckboxField
          label="Sign out my other devices"
          checked={revokeOtherSessions}
          onCheckedChange={setRevokeOtherSessions}
        />
        <PendingButton
          type="submit"
          className="self-start"
          pending={pending}
          pendingLabel="Saving…"
          pendingAnnouncement="Saving your new password"
        >
          Change password
        </PendingButton>
        <FormResult {...state} />
      </FieldGroup>
    </form>
  )
}
