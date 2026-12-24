import { EmptyState } from '@/components/feedback/empty-state'
import { buttonVariants } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { getCurrentUser } from '@/server/auth/sessions'
import Link from 'next/link'
import { Suspense } from 'react'

export default function HomePage() {
  return (
    <main className="flex w-full flex-1 flex-col justify-center">
      <EmptyState
        variant="page"
        title="Welcome to Next Cache Template"
        description="A starting point with accounts already set up."
        action={
          <Suspense fallback={<Skeleton className="h-8 w-32" />}>
            <HomeAction />
          </Suspense>
        }
      />
    </main>
  )
}

async function HomeAction() {
  const user = await getCurrentUser()
  return user ? (
    <Link href="/dashboard" className={buttonVariants({ size: 'lg' })}>
      Go to dashboard
    </Link>
  ) : (
    <Link href="/signup" className={buttonVariants({ size: 'lg' })}>
      Create an account
    </Link>
  )
}
