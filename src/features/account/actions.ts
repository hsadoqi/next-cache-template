import { authClient } from '@/lib/auth-client'

export const signIn = async (formData: FormData) => {
  const { error, data } = await authClient.signIn.email({
    email: String(formData.get('email')),
    password: String(formData.get('password')),
  })

  if (error) {
    throw new Error(error.message ?? 'Sign-in failed')
  }
  return { ...data }
}
