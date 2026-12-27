/**
 * Tells a password manager which saved login the form is about, so it can fill
 * the current password and update the right entry. Never seen or submitted.
 */
export function UsernameHint({ email }: { email: string }) {
  return (
    <input type="text" autoComplete="username" value={email} readOnly hidden />
  )
}
