import type { CurrentUser } from '@/server/auth/sessions'
import type { Route } from 'next'

// Typed as Route, so a link to a page that doesn't exist fails the typecheck
type AppLink = { href: Route; label: string; adminOnly?: boolean }

const appLinks: AppLink[] = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/account', label: 'Account' },
  { href: '/admin', label: 'Admin', adminOnly: true },
]

/**
 * The (protected) pages to link to for this user. Hides links only: each page
 * does its own check with requireUser() or requireAdmin().
 */
export function linksFor(user: Pick<CurrentUser, 'role'> | null) {
  return appLinks.filter((link) => !link.adminOnly || user?.role === 'admin')
}
