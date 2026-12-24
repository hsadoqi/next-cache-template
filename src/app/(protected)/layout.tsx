import { buttonVariants } from '@/components/ui/button'
import { linksFor } from '@/features/account/app-links'
import { KeepSignedIn } from '@/features/account/components/keep-signed-in'
import { getCurrentUser } from '@/server/auth/sessions'
import Link from 'next/link'
import { Suspense } from 'react'

// To add a protected page: put it in this folder, call requireUser() or
// requireAdmin() where it reads data, and add its path to src/proxy.ts.
//
// This layout draws the frame and never waits for the user, so it can be
// prebuilt. It is not a guard: pages below it still run without it.
export default function ProtectedLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <aside className="bg-sidebar text-sidebar-foreground border-sidebar-border border-b p-4 md:w-56 md:shrink-0 md:border-r md:border-b-0">
        <nav aria-label="Main" className="flex gap-1 md:flex-col">
          <Suspense fallback={<NavLinks links={linksFor(null)} />}>
            <UserNavLinks />
          </Suspense>
        </nav>
      </aside>
      <KeepSignedIn />
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  )
}

async function UserNavLinks() {
  return <NavLinks links={linksFor(await getCurrentUser())} />
}

function NavLinks({ links }: { links: ReturnType<typeof linksFor> }) {
  return links.map(({ href, label }) => (
    <Link
      key={href}
      href={href}
      className={buttonVariants({
        variant: 'ghost',
        size: 'lg',
        className: 'justify-start',
      })}
    >
      {label}
    </Link>
  ))
}
