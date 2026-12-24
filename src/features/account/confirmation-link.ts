import { authClient } from '@/lib/auth-client'
import { currentNext, withNext } from '@/lib/safe-path'

/**
 * Where the link in a "confirm your email" message ends up. It has already
 * signed the person in by then, unless the link was used before.
 */
export const confirmedPage = () =>
  withNext('/verify-email?status=verified', currentNext())

export const sendConfirmationLink = (email: string) =>
  authClient.sendVerificationEmail({ email, callbackURL: confirmedPage() })

// "If" on purpose: the server never says whether an email has an account
export const CONFIRMATION_LINK_SENT =
  'If that address still needs confirming, a new link is on its way.'
