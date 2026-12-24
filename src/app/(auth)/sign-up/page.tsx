import { SignUpForm } from '@/features/account/components/sign-up-form'
import Link from 'next/link'

export default function SignUpPage() {
  return (
    <>
      <h1 className="text-3xl font-bold">Create an account</h1>
      <SignUpForm />
      <p className="text-sm">
        Already have an account?{' '}
        <Link href="/sign-in" className="underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </>
  )
}
