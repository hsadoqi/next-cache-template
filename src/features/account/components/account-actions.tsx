import { buttonVariants } from '@/components/ui/button'
import { getCurrentUser } from '@/server/auth/sessions'
import { linksFor } from '../app-links'
import { AccountMenu } from './account-menu'
import { AuthLink } from './auth-link'

/** Signed out: links to sign in or up. Signed in: the account menu. */
export async function AccountActions() {
  const user = await getCurrentUser()
  if (user) return <AccountMenu name={user.name} links={linksFor(user)} />

  return (
    <div className="flex items-center gap-2">
      <AuthLink href="/signin" className={buttonVariants({ variant: 'ghost' })}>
        Sign in
      </AuthLink>
      <AuthLink href="/signup" className={buttonVariants()}>
        Sign up
      </AuthLink>
    </div>
  )
}
