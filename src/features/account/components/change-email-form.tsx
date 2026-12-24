'use client'

import { FieldGroup } from '@/components/ui/field'
import { authClient } from '@/lib/auth-client'
import { getAuthError } from '../auth-error'
import { checkEmail, placeFailure } from '../form-checks'
import { AccountField } from './account-field'
import { FormResult } from './form-result'
import { SubmitButton } from './submit-button'
import { useAccountForm } from './use-account-form'

export function ChangeEmailForm({ email }: { email: string }) {
  const form = useAccountForm({
    validate: (data) => ({
      email:
        String(data.get('email')).toLowerCase() === email.toLowerCase()
          ? 'That’s already your email address.'
          : checkEmail(data),
    }),
    submit: async (data) => {
      const failure = await getAuthError(
        authClient.changeEmail({
          newEmail: String(data.get('email')),
          callbackURL: '/account?notice=email',
        }),
      )
      if (failure) return placeFailure(failure)
      return {
        // "If" on purpose: the server doesn't say when the address is taken,
        // and sends nothing then
        success: `If that address isn’t already in use, we sent a link to ${email} to approve the change. Nothing changes until you open it.`,
      }
    },
  })

  return (
    <form {...form.formProps}>
      <FieldGroup>
        <AccountField
          name="email"
          label="New email"
          type="email"
          autoComplete="email"
          error={form.errorOf('email')}
        />
        <SubmitButton
          className="self-start"
          pending={form.pending}
          pendingLabel="Sending…"
          pendingAnnouncement="Sending the email"
        >
          Change email
        </SubmitButton>
        <FormResult error={form.error} success={form.success} />
      </FieldGroup>
    </form>
  )
}
