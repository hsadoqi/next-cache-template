// Better Auth sends people back with ?error=<code> when an emailed link or a
// provider sign-in fails: capitals for links, lowercase for providers.
const messages: Record<string, string> = {
  TOKEN_EXPIRED: 'That link has expired. Ask for a new one.',
  INVALID_TOKEN: 'That link doesn’t work any more. Ask for a new one.',
  INVALID_USER:
    'That link is for a different account. Sign out, then open it again.',
  USER_NOT_FOUND: 'That account no longer exists.',

  access_denied: 'You cancelled, so nothing changed.',
  account_not_linked:
    'You already have an account with this email. Sign in the way you did before, then connect this one from your account page.',
  account_already_linked_to_different_user:
    'That account is already connected to a different user.',
  "email_doesn't_match":
    'That account uses a different email address, so it can’t be connected.',
  email_does_not_match:
    'That account uses a different email address, so it can’t be connected.',
  email_not_found:
    'That account didn’t share an email address, which we need to sign you in.',
  email_not_verified:
    'Confirm your email address with that provider first, then try again.',
}

/**
 * What to say about an ?error= value, or null without one. The value itself is
 * never shown: anyone can write a link with their own text in it.
 */
export function linkErrorMessage(error: string | string[] | undefined) {
  if (!error) return null
  // hasOwn: ?error=constructor would otherwise find JavaScript's own property
  const message = Object.hasOwn(messages, String(error))
    ? messages[String(error)]
    : undefined
  return message ?? 'That didn’t work. Please try again.'
}
