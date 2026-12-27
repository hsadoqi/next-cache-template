import { AuthFrame } from '@/features/account/components/auth-frame'
import { AuthLink } from '@/features/account/components/auth-link'
import { Notice } from '@/features/account/components/notice'
import { RedirectIfSignedIn } from '@/features/account/components/redirect-if-signed-in'
import { SignUpForm } from '@/features/account/components/sign-up-form'
import { SocialSignIn } from '@/features/account/components/social-sign-in'
import { linkErrorMessage } from '@/features/account/link-error'
import { enabledProviders } from '@/server/auth/social-providers'
import type { Metadata } from 'next'
import { Suspense } from 'react'

export const metadata: Metadata = { title: 'Create an account' }

export default function SignUpPage({ searchParams }: PageProps<'/signup'>) {
  return (
    <AuthFrame
      title="Create an account"
      description={
        <>
          Already have an account?{' '}
          <AuthLink href="/signin" className="underline underline-offset-4">
            Sign in
          </AuthLink>
        </>
      }
    >
      <RedirectIfSignedIn searchParams={searchParams} />
      <Suspense>
        <SignUpNotice searchParams={searchParams} />
      </Suspense>
      <SignUpForm>
        <SocialSignIn providers={enabledProviders} />
      </SignUpForm>
    </AuthFrame>
  )
}

async function SignUpNotice({
  searchParams,
}: Pick<PageProps<'/signup'>, 'searchParams'>) {
  return <Notice error={linkErrorMessage((await searchParams).error)} />
}
