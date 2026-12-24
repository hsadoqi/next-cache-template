'use client'

import { ErrorState } from '@/components/feedback/error-state'
import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { useEffect } from 'react'

function getDigest(error: unknown) {
  return error instanceof Error &&
    'digest' in error &&
    typeof error.digest === 'string'
    ? error.digest
    : null
}

// Renders inside (site)/layout.tsx. Focus moves to the message so keyboard and
// screen-reader users land on what happened.
export default function SiteError({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  // Matches this error to its entry in the server logs
  const digest = getDigest(error)

  return (
    <main className="w-full">
      <ErrorState
        scope="page"
        live="assertive"
        focusOnMount
        title="Couldn’t load this page"
        description={
          <>
            Try again, or go back to the home page.
            {digest && (
              <span className="mt-1 block font-mono">Error ref {digest}</span>
            )}
          </>
        }
        actions={
          <>
            {/* retry() fetches again; reset() would re-render the same failure */}
            <Button size="lg" onClick={() => retry()}>
              Try again
            </Button>
            <Link
              href="/home"
              className={cn(buttonVariants({ variant: 'outline', size: 'lg' }))}
            >
              Go to home
            </Link>
          </>
        }
      />
    </main>
  )
}
