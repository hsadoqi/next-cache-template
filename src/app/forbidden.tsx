import { EmptyState } from '@/components/feedback/empty-state'
import { buttonVariants } from '@/components/ui/button'
import Link from 'next/link'

export default function Forbidden() {
  return (
    <main className="flex flex-1 flex-col justify-center">
      <EmptyState
        variant="page"
        title="You can’t open this page"
        description="Your account doesn’t have access to it."
        action={
          <Link href="/dashboard" className={buttonVariants({ size: 'lg' })}>
            Go to dashboard
          </Link>
        }
      />
    </main>
  )
}
