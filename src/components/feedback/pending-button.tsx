'use client'

import * as React from 'react'

import { cn } from '@/lib/utils'
import { useHydrated } from '@/hooks/use-hydrated'
import { useMinimumPending } from '@/hooks/use-minimum-pending'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

export interface PendingButtonProps extends React.ComponentProps<
  typeof Button
> {
  /** The action this button started is in flight. */
  pending: boolean
  /** Visible label while pending, e.g. "Saving…" (with the ellipsis character). */
  pendingLabel: React.ReactNode
  /**
   * What a screen reader hears when pending starts, e.g. "Saving changes".
   * Announced once, politely, from a region that's always in the DOM.
   */
  pendingAnnouncement?: string
}

/**
 * Progress lives where the action happened: the button that started a save
 * says "Saving…" and refuses a second submit.
 *
 * Use this when the label should say what's happening. For a spinner alone, use
 * `<Button loading>`.
 *
 * - Pending uses `aria-disabled`, not `disabled`, so focus stays on the
 *   button instead of falling to the page.
 * - Clicks (and the form submit they would trigger) are ignored while
 *   pending. A keyboard shortcut such as ⌘S must check `pending` itself.
 * - Both labels share one grid cell, so the button keeps its width.
 * - The pending look is held for at least 400 ms so a fast save doesn't flash.
 */
export function PendingButton({
  pending,
  pendingLabel,
  pendingAnnouncement,
  children,
  className,
  disabled,
  onClick,
  ...props
}: PendingButtonProps) {
  const hydrated = useHydrated()
  const showPending = useMinimumPending(pending)

  const handleClick: PendingButtonProps['onClick'] = (event) => {
    if (showPending) {
      event.preventDefault()
      event.stopPropagation()
      return
    }
    onClick?.(event)
  }

  return (
    <>
      <Button
        {...props}
        disabled={!hydrated || disabled}
        aria-disabled={showPending || undefined}
        data-pending={showPending || undefined}
        onClick={handleClick}
        className={cn(
          'aria-disabled:cursor-progress aria-disabled:opacity-80',
          className,
        )}
      >
        <span className="grid">
          <span
            aria-hidden={showPending || undefined}
            className={cn(
              'inline-flex items-center justify-center gap-1 [grid-area:1/1]',
              showPending && 'invisible',
            )}
          >
            {children}
          </span>
          <span
            aria-hidden={!showPending || undefined}
            className={cn(
              'inline-flex items-center justify-center gap-1.5 [grid-area:1/1]',
              !showPending && 'invisible',
            )}
          >
            <Spinner aria-hidden />
            {pendingLabel}
          </span>
        </span>
      </Button>
      {pendingAnnouncement ? (
        <span role="status" aria-live="polite" className="sr-only">
          {showPending ? pendingAnnouncement : ''}
        </span>
      ) : null}
    </>
  )
}
