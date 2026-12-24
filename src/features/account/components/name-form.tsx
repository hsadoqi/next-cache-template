'use client'

import { PendingButton } from '@/components/feedback/pending-button'
import { FieldGroup } from '@/components/ui/field'
import { authClient } from '@/lib/auth-client'
import { useRouter } from 'next/navigation'
import { useActionState } from 'react'
import { getAuthError } from '../auth-error'
import { AccountField } from './account-field'
import { FormResult } from './form-result'

type FormState = { name: string; error?: string; saved?: boolean }

export function NameForm({ name }: { name: string }) {
  const router = useRouter()
  const [state, formAction, pending] = useActionState(
    async (_previous: FormState, formData: FormData): Promise<FormState> => {
      const name = String(formData.get('name')).trim()
      if (!name) return { name, error: 'Enter your name.' }

      const failure = await getAuthError(authClient.updateUser({ name }))
      if (failure) return { name, error: failure.message }
      // The header shows the name too, and the server renders it
      router.refresh()
      return { name, saved: true }
    },
    { name },
  )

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
        <PendingButton
          type="submit"
          className="self-start"
          pending={pending}
          pendingLabel="Saving…"
          pendingAnnouncement="Saving your name"
        >
          Save name
        </PendingButton>
        <FormResult
          error={state.error}
          success={state.saved ? 'Name saved.' : undefined}
        />
      </FieldGroup>
    </form>
  )
}
