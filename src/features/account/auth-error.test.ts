import { expect, it } from 'vitest'
import { getAuthError } from './auth-error'
import { linkErrorMessage } from './link-error'

const failure = (error: { status: number; code?: string; message?: string }) =>
  getAuthError(Promise.resolve({ error }))

it('returns null when the call worked', async () => {
  expect(await getAuthError(Promise.resolve({ error: null }))).toBeNull()
})

it.each([
  [{ status: 401, message: 'Invalid email or password' }, /^Invalid email/],
  [{ status: 403, code: 'EMAIL_NOT_VERIFIED', message: 'raw' }, /^Confirm/],
  [{ status: 429, message: 'raw' }, /^Too many attempts/],
  [{ status: 500, message: 'relation "user" is missing' }, /^Something went/],
  [{ status: 400 }, /^Something went/],
])('explains %o', async (error, message) => {
  const result = await failure(error)
  expect(result?.message).toMatch(message)
  expect(result?.code).toBe('code' in error ? error.code : undefined)
})

it('explains a lost connection', async () => {
  const result = await getAuthError(Promise.reject(new TypeError('fetch')))
  expect(result?.message).toMatch(/^Couldn’t reach the server/)
})

it('explains link errors without repeating unknown values', () => {
  expect(linkErrorMessage(undefined)).toBeNull()
  expect(linkErrorMessage('access_denied')).toMatch(/^You cancelled/)
  expect(linkErrorMessage('Call 555-0100 now')).toBe(
    'That didn’t work. Please try again.',
  )
  expect(linkErrorMessage('constructor')).toBe(
    'That didn’t work. Please try again.',
  )
  expect(linkErrorMessage(['a', 'b'])).toBe(
    'That didn’t work. Please try again.',
  )
})
