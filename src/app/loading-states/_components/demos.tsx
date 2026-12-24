'use client'

import { LoadingOverlay } from '@/components/feedback/loading-overlay'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { useState, useTransition } from 'react'

// Stands in for a real request
const fakeRequest = () => new Promise((resolve) => setTimeout(resolve, 2000))

export function AutosaveDemo() {
  const [saves, setSaves] = useState(0)
  const [isSaving, startSaving] = useTransition()

  const save = () =>
    startSaving(async () => {
      await fakeRequest()
      startSaving(() => setSaves((count) => count + 1))
    })

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="outline" onClick={save} disabled={isSaving}>
        Edit the draft
      </Button>
      <p role="status" className="text-muted-foreground text-sm">
        {isSaving ? (
          <>
            <Spinner aria-hidden className="mr-1.5" />
            Saving draft…
          </>
        ) : saves > 0 ? (
          'Draft saved'
        ) : (
          'No changes yet'
        )}
      </p>
    </div>
  )
}

export function SaveButtonDemo() {
  const [isSaving, startSaving] = useTransition()

  return (
    <Button
      size="lg"
      loading={isSaving}
      onClick={() => startSaving(async () => void (await fakeRequest()))}
    >
      Save changes
    </Button>
  )
}

export function UploadButtonDemo() {
  const [isUploading, startUploading] = useTransition()

  return (
    <Button
      size="lg"
      variant="outline"
      disabled={isUploading}
      focusableWhenDisabled
      onClick={() => startUploading(async () => void (await fakeRequest()))}
    >
      {isUploading && <Spinner aria-hidden data-icon="inline-start" />}
      {isUploading ? 'Uploading…' : 'Upload file'}
    </Button>
  )
}

const snapshots = [
  { visitors: '1,284', signups: '96', orders: '41' },
  { visitors: '1,311', signups: '98', orders: '43' },
]

export function RefreshCardDemo() {
  const [index, setIndex] = useState(0)
  const [isRefreshing, startRefreshing] = useTransition()
  const stats = snapshots[index % snapshots.length]!

  const refresh = () =>
    startRefreshing(async () => {
      await fakeRequest()
      startRefreshing(() => setIndex((current) => current + 1))
    })

  return (
    <div className="bg-card text-card-foreground flex min-h-52 flex-col rounded-lg border p-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium">Today</h4>
        <Button
          variant="outline"
          size="sm"
          loading={isRefreshing}
          onClick={refresh}
        >
          Refresh
        </Button>
      </div>
      <LoadingOverlay loading={isRefreshing} className="mt-4">
        <dl className="divide-y text-sm">
          {Object.entries(stats).map(([name, value]) => (
            <div key={name} className="flex justify-between py-2.5">
              <dt className="text-muted-foreground capitalize">{name}</dt>
              <dd className="font-medium tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </LoadingOverlay>
    </div>
  )
}
