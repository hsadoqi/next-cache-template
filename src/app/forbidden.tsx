import { buttonVariants } from '@/components/ui/button'
import Link from 'next/link'

export default function Forbidden() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-bold">You can’t open this page</h1>
      <p className="text-muted-foreground text-sm">
        Your account doesn’t have access to it.
      </p>
      <Link href="/dashboard" className={buttonVariants({ size: 'lg' })}>
        Go to dashboard
      </Link>
    </main>
  )
}
