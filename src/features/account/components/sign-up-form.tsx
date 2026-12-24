'use client'

import { FieldFeedback } from '@/components/feedback/field-feedback'
import { PendingButton } from '@/components/feedback/pending-button'
import { FieldGroup } from '@/components/ui/field'
import { authClient } from '@/lib/auth-client'
import { useActionState } from 'react'
import { getAuthError } from '../auth-error'
import { AccountField } from './account-field'

type FormState = { name?: string; email?: string; error?: string }

async function signUp(_previous: FormState, formData: FormData) {
  const name = String(formData.get('name'))
  const email = String(formData.get('email'))
  const password = String(formData.get('password'))

  const error = await getAuthError(
    authClient.signUp.email({ name, email, password }),
  )
  if (error) return { name, email, error }

  // Signing up also signs in. Full load for the same reason as sign-in.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign('/dashboard')
  return { name, email }
}

export function SignUpForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    signUp,
    {},
  )

  return (
    <form action={formAction}>
      <FieldGroup>
        <AccountField
          name="name"
          label="Name"
          autoComplete="name"
          defaultValue={state.name}
        />
        <AccountField
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          defaultValue={state.email}
        />
        <AccountField
          name="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          minLength={8}
        />
        <PendingButton
          type="submit"
          pending={pending}
          pendingLabel="Creating account…"
          pendingAnnouncement="Creating account"
        >
          Create account
        </PendingButton>
        <FieldFeedback role="alert" message={state.error} />
      </FieldGroup>
    </form>
  )
}
