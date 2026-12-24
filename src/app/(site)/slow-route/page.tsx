import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { io } from 'next/cache'
import Link from 'next/link'

// Demo for /loading-states: slow on purpose, so (site)/loading.tsx is visible.
export default async function SlowRoutePage() {
  await io()
  await new Promise((resolve) => setTimeout(resolve, 2500))

  return (
    <main className="space-y-4">
      <h1 className="text-3xl font-bold">The slow page is ready</h1>
      <p className="text-muted-foreground">
        While it rendered, you saw the loading screen for this part of the site.
      </p>
      <Link
        href="/loading-states"
        className={cn(buttonVariants({ variant: 'outline', size: 'lg' }))}
      >
        Back to loading states
      </Link>
    </main>
  )
}
