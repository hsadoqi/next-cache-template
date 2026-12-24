'use client'

import { FieldGroup } from '@/components/ui/field'
import { authClient } from '@/lib/auth-client'
import { currentNext, safePath } from '@/lib/safe-path'
import { useState } from 'react'
import { getAuthError } from '../auth-error'
import { checkEmail, checkFilled, placeFailure } from '../form-checks'
import { AccountField } from './account-field'
import { AuthLink } from './auth-link'
import { CheckboxField } from './checkbox-field'
import { ConfirmEmailAlert } from './confirm-email-alert'
import { FormResult } from './form-result'
import { PasswordField } from './password-field'
import { SubmitButton } from './submit-button'
import { useAccountForm } from './use-account-form'

export function SignInForm() {
  const [rememberMe, setRememberMe] = useState(true)
  const [unconfirmed, setUnconfirmed] = useState<string>()

  const form = useAccountForm({
    validate: (data) => ({
      email: checkEmail(data),
      password: checkFilled(data, 'password', 'Enter your password.'),
    }),
    submit: async (data) => {
      setUnconfirmed(undefined)
      const email = String(data.get('email'))
      const failure = await getAuthError(
        authClient.signIn.email({
          email,
          password: String(data.get('password')),
          rememberMe,
        }),
      )
      // Only sent after a correct password, so this gives nothing away
      if (failure?.code === 'EMAIL_NOT_VERIFIED') {
        setUnconfirmed(email)
        return {}
      }
      if (failure) return placeFailure(failure)

      // Full load, so nothing from before sign-in is reused
      window.location.assign(safePath(currentNext()))
      return { leaving: true }
    },
  })

  return (
    <form {...form.formProps}>
      <FieldGroup>
        {unconfirmed && (
          <ConfirmEmailAlert
            email={unconfirmed}
            title="Confirm your email first"
          >
            Your password is right, but {unconfirmed} isn’t confirmed yet. Open
            the link we emailed you to finish.
          </ConfirmEmailAlert>
        )}
        <AccountField
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          error={form.errorOf('email')}
        />
        <PasswordField
          name="password"
          label="Password"
          autoComplete="current-password"
          error={form.errorOf('password')}
        />
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <CheckboxField
            label="Keep me signed in"
            checked={rememberMe}
            onCheckedChange={setRememberMe}
          />
          <AuthLink
            href="/forgot-password"
            className="text-sm underline underline-offset-4"
          >
            Forgot password?
          </AuthLink>
        </div>
        <SubmitButton
          pending={form.pending}
          pendingLabel="Signing in…"
          pendingAnnouncement="Signing in"
        >
          Sign in
        </SubmitButton>
        <FormResult error={form.error} />
      </FieldGroup>
    </form>
  )
}
