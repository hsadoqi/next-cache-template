'use client'

import { FieldGroup } from '@/components/ui/field'
import { authClient } from '@/lib/auth-client'
import { useState } from 'react'
import { getAuthError } from '../auth-error'
import { confirmedPage } from '../confirmation-link'
import {
  checkEmail,
  checkName,
  checkNewPassword,
  placeFailure,
} from '../form-checks'
import { AccountField } from './account-field'
import { ConfirmEmailAlert } from './confirm-email-alert'
import { FormResult } from './form-result'
import { NewPasswordFields } from './new-password-fields'
import { SubmitButton } from './submit-button'
import { useAccountForm } from './use-account-form'

export function SignUpForm() {
  const [sentTo, setSentTo] = useState<string>()

  const form = useAccountForm({
    validate: (data) => ({
      name: checkName(data),
      email: checkEmail(data),
      ...checkNewPassword(data),
    }),
    submit: async (data) => {
      setSentTo(undefined)
      const email = String(data.get('email'))
      const failure = await getAuthError(
        authClient.signUp.email({
          name: String(data.get('name')).trim(),
          email,
          password: String(data.get('newPassword')),
          callbackURL: confirmedPage(),
        }),
      )
      if (failure) return placeFailure(failure)
      setSentTo(email)
      return {}
    },
  })

  return (
    <form {...form.formProps}>
      <FieldGroup>
        {/* The same when the email already has an account: only the message we
            send there says so, or anyone could test who has one */}
        {sentTo && (
          <ConfirmEmailAlert email={sentTo} title="Check your email">
            We sent a link to {sentTo}. Open it to finish. Wrong address?
            Correct it below and create the account again.
          </ConfirmEmailAlert>
        )}
        <AccountField
          name="name"
          label="Name"
          autoComplete="name"
          maxLength={100}
          error={form.errorOf('name')}
        />
        <AccountField
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          error={form.errorOf('email')}
        />
        <NewPasswordFields label="Password" errorOf={form.errorOf} />
        <SubmitButton
          pending={form.pending}
          pendingLabel="Creating account…"
          pendingAnnouncement="Creating account"
        >
          Create account
        </SubmitButton>
        <FormResult error={form.error} />
      </FieldGroup>
    </form>
  )
}
