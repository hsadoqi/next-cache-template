import { env } from '@/env'
import { accountExistsMessage } from '../email/messages'
import { sendEmail } from '../email/send-email'
import { auth } from './auth'

type User = { id: string; email: string; emailVerified: boolean }

/** Someone signed up with an address that already has an account. */
export async function answerExistingSignUp(user: User): Promise<void> {
  if (user.emailVerified) {
    const signInUrl = new URL('/signin', env.BETTER_AUTH_URL).href
    return sendEmail(accountExistsMessage(user.email, signInUrl))
  }

  // Never confirmed, so the password may be from a stranger who used this
  // address first. If the owner confirmed now, the stranger could sign in too.
  // Drop that password and let whoever opens the email choose one.
  const { internalAdapter } = await auth.$context
  const credential = await internalAdapter.findCredentialAccount(user.id)
  if (credential) await internalAdapter.deleteAccount(credential.id)
  await auth.api.requestPasswordReset({
    body: { email: user.email, redirectTo: '/reset-password' },
  })
}
