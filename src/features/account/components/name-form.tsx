'use client'

import { FieldGroup } from '@/components/ui/field'
import { authClient } from '@/lib/auth-client'
import { useRouter } from 'next/navigation'
import { getAuthError } from '../auth-error'
import { NAME_MAX } from '../name-policy'
import { checkName, placeFailure } from '../form-checks'
import { AccountField } from './account-field'
import { FormResult } from './form-result'
import { SubmitButton } from './submit-button'
import { useAccountForm } from './use-account-form'

export function NameForm({ name }: { name: string }) {
  const router = useRouter()
  const form = useAccountForm({
    validate: (data) => ({ name: checkName(data) }),
    submit: async (data) => {
      const failure = await getAuthError(
        authClient.updateUser({ name: String(data.get('name')).trim() }),
      )
      if (failure) return placeFailure(failure)
      // The header shows the name too, and the server renders it
      router.refresh()
      return { success: 'Name saved.' }
    },
  })

  return (
    <form {...form.formProps}>
      <FieldGroup>
        <AccountField
          name="name"
          label="Name"
          autoComplete="name"
          maxLength={NAME_MAX}
          defaultValue={name}
          error={form.errorOf('name')}
        />
        <SubmitButton
          className="self-start"
          pending={form.pending}
          pendingLabel="Saving…"
          pendingAnnouncement="Saving your name"
        >
          Save name
        </SubmitButton>
        <FormResult error={form.error} success={form.success} />
      </FieldGroup>
    </form>
  )
}
