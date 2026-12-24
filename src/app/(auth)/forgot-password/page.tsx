import { AuthFrame } from '@/features/account/components/auth-frame'
import { AuthLink } from '@/features/account/components/auth-link'
import { EmailLinkForm } from '@/features/account/components/email-link-form'
import { RedirectIfSignedIn } from '@/features/account/components/redirect-if-signed-in'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Forgot password' }

export default function ForgotPasswordPage({
  searchParams,
}: PageProps<'/forgot-password'>) {
  return (
    <AuthFrame
      title="Forgot your password?"
      description={
        <>
          We’ll email you a link to choose a new one.{' '}
          <AuthLink href="/signin" className="underline underline-offset-4">
            Back to sign in
          </AuthLink>
        </>
      }
    >
      <RedirectIfSignedIn searchParams={searchParams} />
      <EmailLinkForm kind="reset" />
    </AuthFrame>
  )
}
