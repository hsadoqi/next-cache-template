import { AuthCard } from '@/features/account/components/auth-card'
import { Notice } from '@/features/account/components/notice'
import { RedirectIfSignedIn } from '@/features/account/components/redirect-if-signed-in'
import { SignUpForm } from '@/features/account/components/sign-up-form'
import { SocialSignIn } from '@/features/account/components/social-sign-in'
import { linkErrorMessage } from '@/features/account/link-error'
import { enabledProviders } from '@/server/auth/social-providers'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'

export const metadata: Metadata = { title: 'Create an account' }

export default function SignUpPage({ searchParams }: PageProps<'/signup'>) {
  return (
    <AuthCard
      title="Create an account"
      description={
        <>
          Already have an account?{' '}
          <Link href="/signin" className="underline underline-offset-4">
            Sign in
          </Link>
        </>
      }
    >
      <RedirectIfSignedIn />
      <Suspense>
        <SignUpNotice searchParams={searchParams} />
      </Suspense>
      <SignUpForm />
      <SocialSignIn providers={enabledProviders} />
    </AuthCard>
  )
}

async function SignUpNotice({
  searchParams,
}: Pick<PageProps<'/signup'>, 'searchParams'>) {
  return <Notice error={linkErrorMessage((await searchParams).error)} />
}
