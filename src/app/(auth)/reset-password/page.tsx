import { buttonVariants } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { AuthFrame } from '@/features/account/components/auth-frame'
import { AuthLink } from '@/features/account/components/auth-link'
import { Notice } from '@/features/account/components/notice'
import { ResetPasswordForm } from '@/features/account/components/reset-password-form'
import { linkErrorMessage } from '@/features/account/link-error'
import type { Metadata } from 'next'
import { Suspense } from 'react'

export const metadata: Metadata = { title: 'Choose a new password' }

// Open to signed-in people too: someone who joined with a provider sets their
// first password here.
export default function ResetPasswordPage({
  searchParams,
}: PageProps<'/reset-password'>) {
  return (
    <AuthFrame
      title="Choose a new password"
      description="You’ll be signed out everywhere, then sign in with the new one."
    >
      <Suspense fallback={<Skeleton className="h-40 w-full" />}>
        <ResetPassword searchParams={searchParams} />
      </Suspense>
    </AuthFrame>
  )
}

async function ResetPassword({
  searchParams,
}: Pick<PageProps<'/reset-password'>, 'searchParams'>) {
  const { token, error } = await searchParams
  if (typeof token === 'string' && !error) {
    return <ResetPasswordForm token={token} />
  }
  return (
    <>
      <Notice error={linkErrorMessage(error ?? 'INVALID_TOKEN')} />
      <AuthLink href="/forgot-password" className={buttonVariants()}>
        Get a new link
      </AuthLink>
    </>
  )
}
