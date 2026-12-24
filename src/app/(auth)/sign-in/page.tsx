import { SignInForm } from '@/features/account/components/sign-in-form'
import Link from 'next/link'

export default function SignInPage() {
  return (
    <>
      <h1 className="text-3xl font-bold">Sign in</h1>
      <SignInForm />
      <p className="text-sm">
        No account yet?{' '}
        <Link href="/sign-up" className="underline underline-offset-4">
          Create one
        </Link>
      </p>
    </>
  )
}
