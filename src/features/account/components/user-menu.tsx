import { getCurrentUser } from '@/server/auth/sessions'
import Link from 'next/link'
import { SignOutButton } from './sign-out-button'

export async function UserMenu() {
  const user = await getCurrentUser()
  if (!user) return null // the page does the redirecting

  return (
    <div className="flex flex-wrap items-center gap-2 md:flex-col md:items-stretch">
      {/* Hides the link only. requireAdmin() is what protects the page. */}
      {user.role === 'admin' && (
        <Link
          href="/admin"
          className="hover:bg-sidebar-accent rounded-md px-2 py-1.5 text-sm"
        >
          Admin
        </Link>
      )}
      <p className="truncate px-2 text-sm font-medium">{user.name}</p>
      <SignOutButton />
    </div>
  )
}
