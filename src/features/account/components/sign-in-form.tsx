'use client'

import { PendingButton } from '@/components/feedback/pending-button'
import { FieldGroup } from '@/components/ui/field'
import { authClient } from '@/lib/auth-client'
import { safePath } from '@/lib/safe-path'
import Link from 'next/link'
import { startTransition, useActionState, useState } from 'react'
import { getAuthError, type AuthFailure } from '../auth-error'
import { AccountField } from './account-field'
import { CheckboxField } from './checkbox-field'
import { ConfirmEmailStep } from './confirm-email-step'
import { FormResult } from './form-result'

type FormState = {
  email?: string
  failure?: AuthFailure
  changingEmail?: boolean
}

export function SignInForm() {
  const [rememberMe, setRememberMe] = useState(true)

  const [state, formAction, pending] = useActionState(
    async (
      previous: FormState,
      formData: FormData | null,
    ): Promise<FormState> => {
      // Without form data: back to the form, to change the email
      if (!formData) return { email: previous.email, changingEmail: true }

      const email = String(formData.get('email'))
      const password = String(formData.get('password'))

      const failure = await getAuthError(
        authClient.signIn.email({ email, password, rememberMe }),
      )
      // React resets the form after an action, so hand the email back
      if (failure) return { email, failure }

      // Full load, so nothing from before sign-in is reused
      const next = new URLSearchParams(window.location.search).get('next')
      window.location.assign(safePath(next))
      return { email }
    },
    {},
  )

  // Only sent after a correct password, so this gives nothing away
  if (state.email && state.failure?.code === 'EMAIL_NOT_VERIFIED') {
    return (
      <ConfirmEmailStep
        email={state.email}
        title="Confirm your email first"
        onChangeEmail={() => startTransition(() => formAction(null))}
      >
        Open the link we emailed you when you signed up. If you can’t find it,
        send a new one.
      </ConfirmEmailStep>
    )
  }

  return (
    <form action={formAction}>
      <FieldGroup>
        <AccountField
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          defaultValue={state.email}
          autoFocus={state.changingEmail}
        />
        <AccountField
          name="password"
          label="Password"
          type="password"
          autoComplete="current-password"
        />
        <div className="flex items-center justify-between gap-4">
          <CheckboxField
            label="Keep me signed in"
            checked={rememberMe}
            onCheckedChange={setRememberMe}
          />
          <Link
            href="/forgot-password"
            className="text-xs/relaxed underline underline-offset-4"
          >
            Forgot password?
          </Link>
        </div>
        <PendingButton
          type="submit"
          pending={pending}
          pendingLabel="Signing in…"
          pendingAnnouncement="Signing in"
        >
          Sign in
        </PendingButton>
        <FormResult error={state.failure?.message} />
      </FieldGroup>
    </form>
  )
}
