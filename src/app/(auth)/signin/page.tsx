import { AuthFrame } from '@/features/account/components/auth-frame'
import { AuthLink } from '@/features/account/components/auth-link'
import { Notice } from '@/features/account/components/notice'
import { RedirectIfSignedIn } from '@/features/account/components/redirect-if-signed-in'
import { SignInForm } from '@/features/account/components/sign-in-form'
import { SocialSignIn } from '@/features/account/components/social-sign-in'
import { linkErrorMessage } from '@/features/account/link-error'
import { enabledProviders } from '@/server/auth/social-providers'
import type { Metadata } from 'next'
import { Suspense } from 'react'

export const metadata: Metadata = { title: 'Sign in' }

export default function SignInPage({ searchParams }: PageProps<'/signin'>) {
  return (
    <AuthFrame
      title="Sign in"
      description={
        <>
          No account yet?{' '}
          <AuthLink href="/signup" className="underline underline-offset-4">
            Create one
          </AuthLink>
        </>
      }
    >
      <RedirectIfSignedIn searchParams={searchParams} />
      <Suspense>
        <SignInNotice searchParams={searchParams} />
      </Suspense>
      <SignInForm />
      <SocialSignIn providers={enabledProviders} />
    </AuthFrame>
  )
}

async function SignInNotice({
  searchParams,
}: Pick<PageProps<'/signin'>, 'searchParams'>) {
  const { error, reset, ended } = await searchParams
  return (
    <Notice
      error={linkErrorMessage(error)}
      info={ended ? 'Your session ended. Sign in again to continue.' : null}
      success={
        reset === 'done' ? 'Password saved. Sign in with your new one.' : null
      }
    />
  )
}
