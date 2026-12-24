'use client'

import { FieldFeedback } from '@/components/feedback/field-feedback'
import { PendingButton } from '@/components/feedback/pending-button'
import { FieldGroup } from '@/components/ui/field'
import { authClient } from '@/lib/auth-client'
import { safePath } from '@/lib/safe-path'
import { useActionState } from 'react'
import { getAuthError } from '../auth-error'
import { AccountField } from './account-field'

type FormState = { email?: string; error?: string }

async function signIn(_previous: FormState, formData: FormData) {
  const email = String(formData.get('email'))
  const password = String(formData.get('password'))

  const error = await getAuthError(authClient.signIn.email({ email, password }))
  // React resets the form after an action, so hand the email back
  if (error) return { email, error }

  // Full load, so nothing from before sign-in is reused
  const next = new URLSearchParams(window.location.search).get('next')
  window.location.assign(safePath(next))
  return { email }
}

export function SignInForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    signIn,
    {},
  )

  return (
    <form action={formAction}>
      <FieldGroup>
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
          autoComplete="current-password"
        />
        <PendingButton
          type="submit"
          pending={pending}
          pendingLabel="Signing in…"
          pendingAnnouncement="Signing in"
        >
          Sign in
        </PendingButton>
        <FieldFeedback role="alert" message={state.error} />
      </FieldGroup>
    </form>
  )
}
