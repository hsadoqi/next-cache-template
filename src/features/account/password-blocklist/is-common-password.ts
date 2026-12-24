import commonPasswords from './common-passwords.json'

const blocklist: ReadonlySet<string> = new Set(commonPasswords)

/**
 * The list is large: forms load this file only once someone types a password.
 * Better Auth also normalizes with NFKC, so look-alike characters don't help.
 */
export function isCommonPassword(password: string) {
  return blocklist.has(password.normalize('NFKC').toLowerCase())
}
