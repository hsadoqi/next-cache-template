'use client'

import { Button } from '@/components/ui/button'
import { FieldGroup } from '@/components/ui/field'
import { authClient } from '@/lib/auth-client'
import { useState } from 'react'
import { flushSync } from 'react-dom'
import { getAuthError } from '../auth-error'
import { confirmedPage } from '../confirmation-link'
import {
  checkEmail,
  checkName,
  checkNewPassword,
  placeFailure,
} from '../form-checks'
import { NAME_MAX } from '../name-policy'
import { AccountField } from './account-field'
import { ConfirmEmailAlert } from './confirm-email-alert'
import { FormResult } from './form-result'
import { NewPasswordFields } from './new-password-fields'
import { SubmitButton } from './submit-button'
import { useAccountForm } from './use-account-form'

/** `children` are the other ways to sign up, hidden together with the form. */
export function SignUpForm({ children }: { children?: React.ReactNode }) {
  const [sentTo, setSentTo] = useState<string>()

  const form = useAccountForm({
    validate: (data) => ({
      name: checkName(data),
      email: checkEmail(data),
      ...checkNewPassword(data),
    }),
    submit: async (data) => {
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

  function correctAddress() {
    // Rendered at once: a hidden field can't take focus
    flushSync(() => setSentTo(undefined))
    form.formProps.ref.current
      ?.querySelector<HTMLInputElement>('[name="email"]')
      ?.focus()
  }

  return (
    <>
      {/* The same when the email already has an account: only the message we
          send there says so, or anyone could test who has one */}
      {sentTo && (
        <ConfirmEmailAlert
          email={sentTo}
          title="Check your email"
          action={
            <Button
              type="button"
              variant="ghost"
              size="lg"
              onClick={correctAddress}
            >
              Use a different address
            </Button>
          }
        >
          We sent a link to {sentTo}. Open it to finish.
        </ConfirmEmailAlert>
      )}
      {/* Hidden, not removed: what was typed is still there to correct */}
      <div hidden={Boolean(sentTo)} className="flex flex-col gap-6">
        <form {...form.formProps}>
          <FieldGroup>
            <AccountField
              name="name"
              label="Name"
              autoComplete="name"
              maxLength={NAME_MAX}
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
        {children}
      </div>
    </>
  )
}
