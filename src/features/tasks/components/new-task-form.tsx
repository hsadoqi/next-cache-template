'use client'

import { FieldFeedback } from '@/components/feedback/field-feedback'
import { PendingButton } from '@/components/feedback/pending-button'
import { useActionState } from 'react'
import { createTask } from '../actions'

export function NewTaskForm() {
  const [result, formAction, pending] = useActionState(createTask, null)
  const error =
    result?.ok === false
      ? (result.error.fieldErrors?.title?.[0] ?? result.error.message)
      : null

  return (
    <form action={formAction} className="flex flex-col gap-1.5">
      <label htmlFor="title" className="text-sm font-medium">
        New task
      </label>
      <div className="flex gap-2">
        <input
          id="title"
          name="title"
          required
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby="title-feedback"
          className="border-input focus-visible:border-ring focus-visible:ring-ring/30 aria-invalid:border-destructive h-8 min-w-0 flex-1 rounded-md border bg-transparent px-2.5 text-sm outline-none focus-visible:ring-2"
        />
        <PendingButton
          type="submit"
          size="lg"
          pending={pending}
          pendingLabel="Adding…"
          pendingAnnouncement="Adding task"
        >
          Add task
        </PendingButton>
      </div>
      <FieldFeedback id="title-feedback" announce message={error} />
    </form>
  )
}
