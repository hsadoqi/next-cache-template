'use client'

import {
  PendingButton,
  type PendingButtonProps,
} from '@/components/feedback/pending-button'
import { useHydrated } from '@/hooks/use-hydrated'
import { cn } from '@/lib/utils'

/** Sends an account form. Off until React is there to handle it. */
export function SubmitButton({ className, ...props }: PendingButtonProps) {
  const hydrated = useHydrated()
  return (
    <PendingButton
      type="submit"
      disabled={!hydrated}
      className={cn('h-10 px-4 text-sm', className)}
      {...props}
    />
  )
}
