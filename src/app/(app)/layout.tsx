import { KeepSignedIn } from '@/features/account/components/keep-signed-in'
import { UserMenu } from '@/features/account/components/user-menu'
import Link from 'next/link'
import { Suspense } from 'react'

const navLink = 'hover:bg-sidebar-accent rounded-md px-2 py-1.5 text-sm'

// Draws the frame and never waits for the user, so it can be prebuilt. It is
// not a guard: pages below it still run, so each one checks next to its data.
export default function AppLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <aside className="bg-sidebar text-sidebar-foreground border-sidebar-border flex flex-wrap items-center justify-between gap-4 border-b p-4 md:w-56 md:shrink-0 md:flex-col md:items-stretch md:border-r md:border-b-0">
        <nav aria-label="Main" className="flex gap-1 md:flex-col">
          <Link href="/dashboard" className={navLink}>
            Dashboard
          </Link>
          <Link href="/tasks" className={navLink}>
            Tasks
          </Link>
        </nav>
        <Suspense
          fallback={
            <div className="bg-muted h-7 w-32 animate-pulse rounded-md md:h-14 md:w-full" />
          }
        >
          <UserMenu />
        </Suspense>
      </aside>
      <KeepSignedIn />
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  )
}
