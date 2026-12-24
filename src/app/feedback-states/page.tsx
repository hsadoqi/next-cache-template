import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '@/components/feedback/alert'
import { EmptyState } from '@/components/feedback/empty-state'
import { ErrorState } from '@/components/feedback/error-state'
import { FieldFeedback } from '@/components/feedback/field-feedback'
import type { Metadata } from 'next'
import {
  BannerDemo,
  ConfirmDialogDemo,
  DialogDemo,
  PendingButtonDemo,
  ToastDemo,
} from './_components/demos'

export const metadata: Metadata = {
  title: 'Feedback states',
}

const tones = ['neutral', 'info', 'success', 'warning', 'error'] as const

function UseCase({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <section className="grid gap-6 border-t py-10 md:grid-cols-[14rem_1fr] md:gap-10">
      <div className="space-y-1.5">
        <h2 className="font-semibold">{title}</h2>
        <p className="text-muted-foreground text-sm">{description}</p>
      </div>
      <div className="min-w-0 space-y-4">{children}</div>
    </section>
  )
}

export default function FeedbackStatesPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-16">
      <header className="pb-10">
        <h1 className="text-3xl font-semibold tracking-tight">
          Feedback states
        </h1>
        <p className="text-muted-foreground mt-2 max-w-prose">
          Ordered by how much they interrupt. Start at the top, and only move
          down when the one above isn’t enough.
        </p>
      </header>

      <UseCase
        title="Inline"
        description="The default. Sits right next to the thing it’s about."
      >
        <PendingButtonDemo />
        <FieldFeedback message="Enter an email address." />
        <FieldFeedback tone="pending" message="Checking availability…" />
      </UseCase>

      <UseCase
        title="Alerts"
        description="A notice inside the page. Only warnings and errors get colour."
      >
        {tones.map((tone) => (
          <Alert key={tone} tone={tone}>
            <AlertTitle className="capitalize">{tone}</AlertTitle>
            <AlertDescription>What happened, and what to do.</AlertDescription>
          </Alert>
        ))}
      </UseCase>

      <UseCase
        title="Empty and error"
        description="Fill the space where content would have been."
      >
        <div className="rounded-lg border">
          <EmptyState
            title="No notes yet"
            description="Notes you write will show up here."
          />
        </div>
        <div className="rounded-lg border">
          <ErrorState
            title="Couldn’t load notes"
            description="Check your connection and try again."
          />
        </div>
      </UseCase>

      <UseCase
        title="Toasts"
        description="Confirms something that already happened. Errors stay until they’re closed."
      >
        <ToastDemo />
      </UseCase>

      <UseCase
        title="Banner"
        description="Something true for the whole view, until it’s resolved."
      >
        <BannerDemo />
      </UseCase>

      <UseCase
        title="Dialogs"
        description="These block the page. Ask for confirmation only when it can’t be undone."
      >
        <div className="flex flex-wrap gap-3">
          <DialogDemo />
          <ConfirmDialogDemo />
        </div>
      </UseCase>
    </main>
  )
}
