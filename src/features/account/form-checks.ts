import type { AuthFailure } from './auth-error'
import { findNameProblem, nameMessages } from './name-policy'
import { findPasswordShapeProblem, passwordMessages } from './password-policy'

/** What is wrong with each field, by the field's name. */
export type FieldErrors = Record<string, string | undefined>

const EMAIL_MESSAGE = 'Enter an email address like name@example.com.'

/** Catches slips only. The server decides what a valid address is. */
export function checkEmail(data: FormData) {
  return /^\S+@\S+\.\S+$/.test(String(data.get('email')).trim())
    ? undefined
    : EMAIL_MESSAGE
}

export function checkName(data: FormData) {
  const name = String(data.get('name')).trim()
  if (!name) return 'Enter your name.'
  const problem = findNameProblem(name)
  return problem ? nameMessages[problem] : undefined
}

/** For a password that already exists: the rules for new ones don't apply. */
export function checkFilled(data: FormData, name: string, message: string) {
  return data.get(name) ? undefined : message
}

/** Errors for <NewPasswordFields />. */
export function checkNewPassword(data: FormData): FieldErrors {
  const password = String(data.get('newPassword'))
  const confirmation = String(data.get('confirmPassword'))
  const problem = findPasswordShapeProblem(password)
  return {
    newPassword: problem ? passwordMessages[problem] : undefined,
    confirmPassword: !confirmation
      ? 'Type the password again.'
      : confirmation !== password
        ? 'The passwords don’t match.'
        : undefined,
  }
}

const fieldOfCode: Record<string, string> = {
  INVALID_EMAIL: 'email',
  NAME_TOO_LONG: 'name',
  INVALID_PASSWORD: 'currentPassword',
  PASSWORD_TOO_SHORT: 'newPassword',
  PASSWORD_TOO_LONG: 'newPassword',
  PASSWORD_COMMON: 'newPassword',
}

/** Puts a refusal from the server beside its field, or under the whole form. */
export function placeFailure({ code, message }: AuthFailure): {
  error?: string
  fields?: FieldErrors
} {
  const field =
    code && Object.hasOwn(fieldOfCode, code) ? fieldOfCode[code] : undefined
  if (!field) return { error: message }
  return { fields: { [field]: field === 'email' ? EMAIL_MESSAGE : message } }
}
