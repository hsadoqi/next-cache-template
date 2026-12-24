'use client'

import { FieldGroup } from '@/components/ui/field'
import { authClient } from '@/lib/auth-client'
import { currentNext, withNext } from '@/lib/safe-path'
import { getAuthError } from '../auth-error'
import {
  CONFIRMATION_LINK_SENT,
  sendConfirmationLink,
} from '../confirmation-link'
import { checkEmail, placeFailure } from '../form-checks'
import { AccountField } from './account-field'
import { FormResult } from './form-result'
import { SubmitButton } from './submit-button'
import { useAccountForm } from './use-account-form'

const kinds = {
  verify: {
    send: sendConfirmationLink,
    button: 'Send a new link',
    sent: CONFIRMATION_LINK_SENT,
  },
  reset: {
    send: (email: string) =>
      authClient.requestPasswordReset({
        email,
        redirectTo: withNext('/reset-password', currentNext()),
      }),
    button: 'Email me a link',
    // "If" on purpose: the server never says whether an email has an account
    sent: 'If that address has an account, a link is on its way. It works for one hour.',
  },
}

/** Asks for an email with a link in it. Submitting again sends another one. */
export function EmailLinkForm({
  kind,
  email,
}: {
  kind: keyof typeof kinds
  email?: string
}) {
  const { send, button, sent } = kinds[kind]
  const form = useAccountForm({
    validate: (data) => ({ email: checkEmail(data) }),
    submit: async (data) => {
      const failure = await getAuthError(send(String(data.get('email'))))
      return failure ? placeFailure(failure) : { success: sent }
    },
  })

  return (
    <form {...form.formProps}>
      <FieldGroup>
        <AccountField
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          defaultValue={email}
          error={form.errorOf('email')}
        />
        <SubmitButton
          pending={form.pending}
          pendingLabel="Sending…"
          pendingAnnouncement="Sending the email"
        >
          {button}
        </SubmitButton>
        <FormResult error={form.error} success={form.success} />
      </FieldGroup>
    </form>
  )
}
