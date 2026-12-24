import { buttonVariants } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'
import type { Route } from 'next'
import { io } from 'next/cache'
import Link from 'next/link'
import { Suspense } from 'react'

// Demo for /loading-states: slow on purpose, so (site)/loading.tsx is visible.
export default async function SlowRoutePage({
  params,
}: {
  params: Promise<{ slug: string[] }>
}) {
  const { slug } = await params
  await io()
  await new Promise((resolve) => setTimeout(resolve, 2500))
  const reolvedSlug = slug ? `/${slug.join('/')}` : '/loading-states'
  return (
    <main className="space-y-4">
      <h1 className="text-3xl font-bold">The slow page is ready</h1>
      <p className="text-muted-foreground">
        While it rendered, you saw the loading screen for this part of the site.
      </p>
      <Suspense fallback={<Spinner variant="dots" size="sm" />}>
        <Link
          prefetch
          href={reolvedSlug as Route}
          className={cn(buttonVariants({ variant: 'outline', size: 'lg' }))}
        >
          Back to loading states
        </Link>
      </Suspense>
    </main>
  )
}
