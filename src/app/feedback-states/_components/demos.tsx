'use client'

import { Banner } from '@/components/feedback/banner'
import { ConfirmDestructiveDialog } from '@/components/feedback/confirm-destructive-dialog'
import { PendingButton } from '@/components/feedback/pending-button'
import { feedbackToast } from '@/components/feedback/toast'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { actionFailure, actionSuccess } from '@/lib/feedback/actions'
import { useRef, useState, useTransition } from 'react'

// Stands in for a real request
const fakeRequest = () => new Promise((resolve) => setTimeout(resolve, 1000))

export function PendingButtonDemo() {
  const [isSaving, startSaving] = useTransition()

  return (
    <PendingButton
      size="lg"
      pending={isSaving}
      pendingLabel="Saving…"
      pendingAnnouncement="Saving changes"
      onClick={() => startSaving(async () => void (await fakeRequest()))}
    >
      Save changes
    </PendingButton>
  )
}

export function ToastDemo() {
  return (
    <div className="flex flex-wrap gap-3">
      <Button
        variant="outline"
        size="lg"
        onClick={() => feedbackToast.success('Link copied')}
      >
        Copy link
      </Button>
      <Button
        variant="outline"
        size="lg"
        onClick={() =>
          feedbackToast.undo('Note archived', () =>
            feedbackToast.message('Note restored'),
          )
        }
      >
        Archive note
      </Button>
      <Button
        variant="outline"
        size="lg"
        onClick={() =>
          feedbackToast.error('Couldn’t export the report', {
            description: 'It stays here until you close it.',
          })
        }
      >
        Export report
      </Button>
    </div>
  )
}

export function BannerDemo() {
  const [isOpen, setIsOpen] = useState(true)

  if (!isOpen) {
    return (
      <Button variant="outline" size="lg" onClick={() => setIsOpen(true)}>
        Show the banner again
      </Button>
    )
  }

  return (
    <Banner
      tone="warning"
      onDismiss={() => setIsOpen(false)}
      dismissLabel="Dismiss offline notice"
    >
      You’re offline. Changes are saved on this device.
    </Banner>
  )
}

export function DialogDemo() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" size="lg" />}>
        Keyboard shortcuts
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>
            Press Esc or click outside to close.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button />}>Got it</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function ConfirmDialogDemo() {
  const [isOpen, setIsOpen] = useState(false)
  const attempts = useRef(0)

  // Fails the first time, to show the error inside the dialog
  const deleteNote = async () => {
    await fakeRequest()
    attempts.current += 1
    if (attempts.current % 2 === 1) {
      return actionFailure(
        'NETWORK_ERROR',
        'Couldn’t delete this note. Check your connection.',
      )
    }
    feedbackToast.success('Note deleted')
    return actionSuccess(null)
  }

  return (
    <>
      <Button variant="destructive" size="lg" onClick={() => setIsOpen(true)}>
        Delete note
      </Button>
      <ConfirmDestructiveDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Delete “Meeting notes” permanently?"
        impacts={['remove it from 2 dashboards']}
        confirmLabel="Delete permanently"
        pendingLabel="Deleting…"
        onConfirm={deleteNote}
      />
    </>
  )
}
