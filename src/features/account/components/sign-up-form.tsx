'use client'

import { PendingButton } from '@/components/feedback/pending-button'
import { FieldGroup } from '@/components/ui/field'
import { authClient } from '@/lib/auth-client'
import { startTransition, useActionState } from 'react'
import { getAuthError } from '../auth-error'
import { VERIFY_CALLBACK } from '../verify-callback'
import { AccountField, NewPasswordField } from './account-field'
import { ConfirmEmailStep } from './confirm-email-step'
import { FormResult } from './form-result'

type FormState = {
  name?: string
  email?: string
  error?: string
  created?: boolean
  changingEmail?: boolean
}

/** Without form data: back to the form, to change the email. */
async function signUp(previous: FormState, formData: FormData | null) {
  if (!formData) {
    return { name: previous.name, email: previous.email, changingEmail: true }
  }
  const name = String(formData.get('name')).trim()
  const email = String(formData.get('email'))
  const password = String(formData.get('newPassword'))
  if (!name) return { name, email, error: 'Enter your name.' }

  const failure = await getAuthError(
    authClient.signUp.email({
      name,
      email,
      password,
      callbackURL: VERIFY_CALLBACK,
    }),
  )
  if (failure) return { name, email, error: failure.message }
  return { name, email, created: true }
}

export function SignUpForm() {
  const [state, formAction, pending] = useActionState<
    FormState,
    FormData | null
  >(signUp, {})

  // Also shown when the email already has an account; the email says which
  if (state.created && state.email) {
    return (
      <ConfirmEmailStep
        email={state.email}
        title="Check your email"
        onChangeEmail={() => startTransition(() => formAction(null))}
      >
        We sent a link to {state.email}. Open it to finish.
      </ConfirmEmailStep>
    )
  }

  return (
    <form action={formAction}>
      <FieldGroup>
        <AccountField
          name="name"
          label="Name"
          autoComplete="name"
          maxLength={100}
          defaultValue={state.name}
        />
        <AccountField
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          defaultValue={state.email}
          autoFocus={state.changingEmail}
        />
        <NewPasswordField label="Password" />
        <PendingButton
          type="submit"
          pending={pending}
          pendingLabel="Creating account…"
          pendingAnnouncement="Creating account"
        >
          Create account
        </PendingButton>
        <FormResult error={state.error} />
      </FieldGroup>
    </form>
  )
}
