import { AuthCard } from '@/features/account/components/auth-card'
import { EmailLinkForm } from '@/features/account/components/email-link-form'
import { RedirectIfSignedIn } from '@/features/account/components/redirect-if-signed-in'
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Forgot password' }

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Forgot your password?"
      description={
        <>
          We’ll email you a link to choose a new one.{' '}
          <Link href="/signin" className="underline underline-offset-4">
            Back to sign in
          </Link>
        </>
      }
    >
      <RedirectIfSignedIn />
      <EmailLinkForm kind="reset" />
    </AuthCard>
  )
}
