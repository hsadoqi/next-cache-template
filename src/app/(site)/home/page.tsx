import { EmptyState } from '@/components/feedback/empty-state'
import { buttonVariants } from '@/components/ui/button'
import Link from 'next/link'
import { Suspense } from 'react'

export default function HomePage() {
  return (
    <>
      <main className="flex w-full flex-1 flex-col items-center justify-between sm:items-start">
        <h2 className="text-3xl font-bold">Home</h2>
        <EmptyState
          variant="page"
          className="min-h-0"
          title="Welcome to the Home Page"
          description="This is a simple empty state."
        />
        <Suspense fallback={<div>Loading...</div>}>
          <Link href="/" className={buttonVariants()}>
            <span aria-hidden="true" className="mr-2">
              🚀
            </span>
            Go Home
          </Link>
        </Suspense>
      </main>
    </>
  )
}
