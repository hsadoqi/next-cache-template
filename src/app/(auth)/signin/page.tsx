import { AuthCard } from '@/features/account/components/auth-card'
import { Notice } from '@/features/account/components/notice'
import { RedirectIfSignedIn } from '@/features/account/components/redirect-if-signed-in'
import { SignInForm } from '@/features/account/components/sign-in-form'
import { SocialSignIn } from '@/features/account/components/social-sign-in'
import { linkErrorMessage } from '@/features/account/link-error'
import { enabledProviders } from '@/server/auth/social-providers'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'

export const metadata: Metadata = { title: 'Sign in' }

export default function SignInPage({ searchParams }: PageProps<'/signin'>) {
  return (
    <AuthCard
      title="Sign in"
      description={
        <>
          No account yet?{' '}
          <Link href="/signup" className="underline underline-offset-4">
            Create one
          </Link>
        </>
      }
    >
      <RedirectIfSignedIn />
      <Suspense>
        <SignInNotice searchParams={searchParams} />
      </Suspense>
      <SignInForm />
      <SocialSignIn providers={enabledProviders} />
    </AuthCard>
  )
}

async function SignInNotice({
  searchParams,
}: Pick<PageProps<'/signin'>, 'searchParams'>) {
  const { error, reset } = await searchParams
  return (
    <Notice
      error={linkErrorMessage(error)}
      success={
        reset === 'done' ? 'Password saved. Sign in with your new one.' : null
      }
    />
  )
}
