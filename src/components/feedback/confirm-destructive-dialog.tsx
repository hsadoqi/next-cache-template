'use client'

import { unstable_rethrow } from 'next/navigation'
import * as React from 'react'

import type { ActionResult } from '@/lib/feedback/actions'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { FieldFeedback } from './field-feedback'
import { PendingButton } from './pending-button'

export interface ConfirmDestructiveDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Names the object: Delete “Q3 retro” permanently? */
  title: React.ReactNode
  /** Defaults to "This can't be undone." plus a lead-in when there are impacts. */
  description?: React.ReactNode
  /**
   * What else the action breaks, counted from the relationship data, never
   * guessed: "remove it from 2 dashboards and 1 project".
   */
  impacts?: React.ReactNode[]
  confirmLabel: string
  /** Shown on the confirm button while the server works: "Deleting…". */
  pendingLabel: string
  cancelLabel?: string
  /**
   * Runs the irreversible action. The dialog stays open until it resolves:
   * on success it closes; on failure it shows the error inside the dialog and
   * the confirm button becomes "Try again".
   */
  onConfirm: () => Promise<ActionResult<unknown>>
  /** Where focus goes when the dialog closes (defaults to the trigger). */
  finalFocus?: React.ComponentProps<typeof AlertDialogContent>['finalFocus']
}

/**
 * The only blocking surface: an irreversible decision. Not optimistic. Focus
 * starts on Cancel (the safe action), Esc cancels, and the dialog can't be
 * dismissed while the action is in flight.
 */
export function ConfirmDestructiveDialog({
  open,
  onOpenChange,
  title,
  description,
  impacts = [],
  confirmLabel,
  pendingLabel,
  cancelLabel = 'Cancel',
  onConfirm,
  finalFocus,
}: ConfirmDestructiveDialogProps) {
  const cancelRef = React.useRef<HTMLButtonElement>(null)
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [wasOpen, setWasOpen] = React.useState(open)

  // Each opening starts clean.
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setError(null)
  }

  const handleOpenChange = (next: boolean) => {
    if (!next && pending) return
    onOpenChange(next)
  }

  const confirm = async () => {
    if (pending) return
    setPending(true)
    setError(null)
    try {
      const result = await onConfirm()
      if (result.ok) {
        onOpenChange(false)
      } else {
        setError(result.error.message)
      }
    } catch (thrown) {
      // Lets a redirect() inside a Server Action through
      unstable_rethrow(thrown)
      console.error(thrown)
      setError('Something went wrong. Please try again.')
    } finally {
      setPending(false)
    }
  }

  const hasImpacts = impacts.length > 0

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent initialFocus={cancelRef} finalFocus={finalFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription render={<div />}>
            {description ?? (
              <p>This can’t be undone.{hasImpacts ? ' It will also:' : ''}</p>
            )}
            {hasImpacts ? (
              <ul className="mt-1 list-disc pl-4 text-left">
                {impacts.map((impact, index) => (
                  <li key={index}>{impact}</li>
                ))}
              </ul>
            ) : null}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error ? (
          <FieldFeedback
            role="alert"
            tone="error"
            message={error}
            data-slot="confirm-error"
          />
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel ref={cancelRef}>{cancelLabel}</AlertDialogCancel>
          <PendingButton
            variant="destructive"
            pending={pending}
            pendingLabel={pendingLabel}
            onClick={confirm}
          >
            {error ? 'Try again' : confirmLabel}
          </PendingButton>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
