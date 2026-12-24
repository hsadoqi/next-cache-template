import { EmptyState } from '@/components/feedback/empty-state'
import { buttonVariants } from '@/components/ui/button'
import Link from 'next/link'

export default function RootNotFound() {
  return (
    <main className="flex flex-1 flex-col justify-center">
      <EmptyState
        variant="page"
        title="Page not found"
        description="It may have been moved or deleted."
        action={
          <Link href="/" className={buttonVariants({ size: 'lg' })}>
            Go to home
          </Link>
        }
      />
    </main>
  )
}
