type AuthError = { status: number; code?: string; message?: string }

export type AuthFailure = { code?: string; message: string }

// Where Better Auth's own wording is too technical, or doesn't say what to do.
// Everything else uses its message, e.g. "Invalid email or password".
const messages: Record<string, string> = {
  EMAIL_NOT_VERIFIED: 'Confirm your email address before you sign in.',
  INVALID_PASSWORD: 'That isn’t your current password.',
  INVALID_TOKEN:
    'This link has expired or was already used. Ask for a new one.',
  SESSION_NOT_FRESH:
    'You signed in a while ago. Sign out and in again, then retry.',
  UNAUTHORIZED: 'You’re signed out. Sign in again to continue.',
  VALIDATION_ERROR: 'Check what you entered and try again.',
}

/** Runs a Better Auth client call and returns what to tell the user, if it failed. */
export async function getAuthError(
  request: Promise<{ error: AuthError | null }>,
): Promise<AuthFailure | null> {
  try {
    const { error } = await request
    if (!error) return null
    const { status, code } = error
    if (status === 429) {
      return { code, message: 'Too many attempts. Wait a minute, then retry.' }
    }
    // 4xx messages are written for users. A 5xx is our fault, so don't blame
    // what they typed.
    if (status >= 400 && status < 500) {
      const message =
        (code && Object.hasOwn(messages, code) && messages[code]) ||
        error.message
      if (message) return { code, message }
    }
    return { code, message: 'Something went wrong. Please try again.' }
  } catch {
    return {
      message:
        'Couldn’t reach the server. Check your connection and try again.',
    }
  }
}
