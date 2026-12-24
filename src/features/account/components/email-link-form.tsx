'use client'

import { PendingButton } from '@/components/feedback/pending-button'
import { FieldGroup } from '@/components/ui/field'
import { authClient } from '@/lib/auth-client'
import { useActionState } from 'react'
import { getAuthError } from '../auth-error'
import { VERIFY_CALLBACK } from '../verify-callback'
import { AccountField } from './account-field'
import { FormResult } from './form-result'

// "If" on purpose: the server never says whether an email has an account
const kinds = {
  verify: {
    send: (email: string) =>
      authClient.sendVerificationEmail({ email, callbackURL: VERIFY_CALLBACK }),
    button: 'Send a new link',
    sent: 'If that address still needs confirming, a new link is on its way.',
  },
  reset: {
    send: (email: string) =>
      authClient.requestPasswordReset({ email, redirectTo: '/reset-password' }),
    button: 'Email me a link',
    sent: 'If that address has an account, a link is on its way. It works for one hour.',
  },
}

type FormState = { email?: string; error?: string; sent?: boolean }

/** Asks for an email with a link in it. Submitting again sends another one. */
export function EmailLinkForm({
  kind,
  email,
}: {
  kind: keyof typeof kinds
  email?: string
}) {
  const { send, button, sent } = kinds[kind]

  const [state, formAction, pending] = useActionState(
    async (_previous: FormState, formData: FormData): Promise<FormState> => {
      const email = String(formData.get('email'))
      const failure = await getAuthError(send(email))
      return failure ? { email, error: failure.message } : { email, sent: true }
    },
    { email },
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
        <PendingButton
          type="submit"
          pending={pending}
          pendingLabel="Sending…"
          pendingAnnouncement="Sending the email"
        >
          {button}
        </PendingButton>
        <FormResult
          error={state.error}
          success={state.sent ? sent : undefined}
        />
      </FieldGroup>
    </form>
  )
}
