import { LoadingState } from '@/components/feedback/loading-state'
import { Button, buttonVariants } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'
import type { Metadata } from 'next'
import { io } from 'next/cache'
import Link from 'next/link'
import { Suspense } from 'react'
import {
  AutosaveDemo,
  RefreshCardDemo,
  SaveButtonDemo,
  UploadButtonDemo,
} from './_components/demos'

export const metadata: Metadata = {
  title: 'Loading states',
}

const sizes = ['text', 'sm', 'md', 'lg'] as const
const buttonStyles = [
  'default',
  'secondary',
  'outline',
  'ghost',
  'destructive',
] as const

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
      <div className="min-w-0 space-y-6">{children}</div>
    </section>
  )
}

function Example({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2.5">
      <h3 className="text-muted-foreground text-xs">{label}</h3>
      {children}
    </div>
  )
}

async function RecentActivity() {
  await io()
  // Stands in for a slow query
  await new Promise((resolve) => setTimeout(resolve, 2500))

  return (
    <ul className="w-full divide-y self-start px-4 text-sm">
      {['Invoice paid', 'New member joined', 'Report exported'].map((event) => (
        <li key={event} className="py-3">
          {event}
        </li>
      ))}
    </ul>
  )
}

export default function LoadingStatesPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-16">
      <header className="pb-10">
        <h1 className="text-3xl font-semibold tracking-tight">
          Loading states
        </h1>
        <p className="text-muted-foreground mt-2 max-w-prose">
          One spinner, from a single word up to a whole page. Buttons and cards
          marked “try it” run for two seconds.
        </p>
      </header>

      <UseCase
        title="Spinner"
        description="Takes its colour from the text around it. The text size also scales with the font."
      >
        {(['ring', 'dots'] as const).map((variant) => (
          <Example key={variant} label={variant}>
            <div className="flex items-end gap-8">
              {sizes.map((size) => (
                <div key={size} className="flex flex-col items-center gap-2">
                  <Spinner aria-hidden variant={variant} size={size} />
                  <span className="text-muted-foreground text-xs">{size}</span>
                </div>
              ))}
            </div>
          </Example>
        ))}
      </UseCase>

      <UseCase
        title="Inline"
        description="For small background work that shouldn’t interrupt anyone."
      >
        <Example label="Scales with the text">
          <p className="text-sm">
            <Spinner aria-hidden /> Checking availability
          </p>
          <p className="text-2xl font-semibold">
            <Spinner aria-hidden /> Checking availability
          </p>
        </Example>
        <Example label="Someone is writing">
          <p className="text-muted-foreground text-sm">
            Sam is typing <Spinner aria-hidden variant="dots" />
          </p>
        </Example>
        <Example label="Autosave (try it)">
          <AutosaveDemo />
        </Example>
      </UseCase>

      <UseCase
        title="Buttons"
        description="The button that was pressed shows the progress, and can’t be pressed twice."
      >
        <Example label="Same width while loading (try it)">
          <SaveButtonDemo />
        </Example>
        <Example label="Label describes the progress (try it)">
          <UploadButtonDemo />
        </Example>
        <Example label="Every style">
          <div className="flex flex-wrap gap-3">
            {buttonStyles.map((variant) => (
              <Button key={variant} variant={variant} loading>
                Continue
              </Button>
            ))}
          </div>
        </Example>
      </UseCase>

      <UseCase
        title="Cards"
        description="With nothing to show yet, fill the card. With data already there, keep it visible."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Example label="First load">
            <div className="bg-card text-card-foreground flex min-h-52 rounded-lg border">
              <LoadingState title="Loading today’s numbers…" />
            </div>
          </Example>
          <Example label="Refresh (try it)">
            <RefreshCardDemo />
          </Example>
        </div>
      </UseCase>

      <UseCase
        title="Sections"
        description="The page arrives first and the slow part streams in. Reload to see it again."
      >
        <div className="flex min-h-52 rounded-lg border">
          <Suspense
            fallback={
              <LoadingState
                title="Loading recent activity…"
                description="The rest of the page is ready to use."
              />
            }
          >
            <RecentActivity />
          </Suspense>
        </div>
      </UseCase>

      <UseCase
        title="Routes"
        description="Next.js shows loading.tsx as soon as you navigate, while the page renders."
      >
        <Link
          href="/slow-route"
          className={cn(buttonVariants({ variant: 'outline', size: 'lg' }))}
        >
          Open a slow page
        </Link>
      </UseCase>
    </main>
  )
}
