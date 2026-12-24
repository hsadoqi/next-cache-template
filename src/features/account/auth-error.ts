type AuthError = { status: number; message?: string }

/** Runs a Better Auth client call and returns what to tell the user, if it failed. */
export async function getAuthError(
  request: Promise<{ error: AuthError | null }>,
): Promise<string | null> {
  try {
    const { error } = await request
    if (!error) return null
    if (error.status === 429) return 'Too many attempts. Wait a moment.'
    // 4xx messages are written for users ("Invalid email or password"). A 5xx
    // is our fault, so don't blame what they typed.
    if (error.status >= 400 && error.status < 500 && error.message) {
      return error.message
    }
    return 'Something went wrong. Please try again.'
  } catch {
    return 'Couldn’t reach the server. Check your connection and try again.'
  }
}
