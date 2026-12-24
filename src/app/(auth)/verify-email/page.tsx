import { AuthFrame } from '@/features/account/components/auth-frame'
import { AuthLink } from '@/features/account/components/auth-link'
import { EmailLinkForm } from '@/features/account/components/email-link-form'
import { Notice } from '@/features/account/components/notice'
import { RedirectIfSignedIn } from '@/features/account/components/redirect-if-signed-in'
import { linkErrorMessage } from '@/features/account/link-error'
import type { Metadata } from 'next'
import { Suspense } from 'react'

export const metadata: Metadata = { title: 'Confirm your email' }

// The link in the email lands here. Better Auth has signed the person in by
// then, so a link that works goes straight on to the dashboard.
export default function VerifyEmailPage({
  searchParams,
}: PageProps<'/verify-email'>) {
  return (
    <AuthFrame
      title="Confirm your email"
      description={
        <>
          Already confirmed?{' '}
          <AuthLink href="/signin" className="underline underline-offset-4">
            Sign in
          </AuthLink>
        </>
      }
    >
      <RedirectIfSignedIn searchParams={searchParams} />
      <Suspense>
        <VerifyNotice searchParams={searchParams} />
      </Suspense>
      <EmailLinkForm kind="verify" />
    </AuthFrame>
  )
}

async function VerifyNotice({
  searchParams,
}: Pick<PageProps<'/verify-email'>, 'searchParams'>) {
  const { error, status } = await searchParams
  return (
    <Notice
      error={linkErrorMessage(error)}
      success={
        // No session, so this link was opened before
        status === 'verified'
          ? 'Your email is confirmed. You can sign in.'
          : null
      }
    />
  )
}
