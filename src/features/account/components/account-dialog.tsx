'use client'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { useHydrated } from '@/hooks/use-hydrated'
import { useState } from 'react'

export type AccountDialogControls = {
  close: () => void
  /** Keeps the dialog open until this is done, so its result is always seen. */
  hold: <T>(work: Promise<T>) => Promise<T>
}

/**
 * A button on the account page that opens a form. The form only exists while
 * the dialog is open, so passwords and errors are gone the next time.
 */
export function AccountDialog({
  trigger,
  title,
  description,
  children,
}: {
  trigger: string
  title: string
  description: string
  children: (controls: AccountDialogControls) => React.ReactNode
}) {
  const hydrated = useHydrated()
  const [open, setOpen] = useState(false)
  const [held, setHeld] = useState(false)

  async function hold<T>(work: Promise<T>) {
    setHeld(true)
    try {
      return await work
    } finally {
      setHeld(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next || !held) setOpen(next)
      }}
    >
      <DialogTrigger
        render={<Button variant="outline" disabled={!hydrated} />}
      >
        {trigger}
      </DialogTrigger>
      {/* Scrolls by itself: the password form is taller than a small phone */}
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto p-6 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">{title}</DialogTitle>
          <DialogDescription className="text-sm">
            {description}
          </DialogDescription>
        </DialogHeader>
        {children({ close: () => setOpen(false), hold })}
      </DialogContent>
    </Dialog>
  )
}
