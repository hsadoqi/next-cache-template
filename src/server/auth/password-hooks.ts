import { env } from '@/env'
import { isCommonPassword } from '@/features/account/password-blocklist/is-common-password'
import {
  findPasswordShapeProblem,
  passwordMessages,
} from '@/features/account/password-policy'
import { APIError, createAuthMiddleware, isAPIError } from 'better-auth/api'
import { passwordChangedMessage } from '../email/messages'
import { sendEmail } from '../email/send-email'

// Where a new password comes in, and what the field is called there
const newPasswordField: Record<string, string> = {
  '/sign-up/email': 'password',
  '/reset-password': 'newPassword',
  '/change-password': 'newPassword',
}

/** The forms check too, but only this can't be skipped. */
export const checkNewPassword = createAuthMiddleware(async (ctx) => {
  const password = ctx.body?.[newPasswordField[ctx.path] ?? '']
  if (typeof password !== 'string') return

  const code =
    findPasswordShapeProblem(password) ??
    (isCommonPassword(password) ? 'PASSWORD_COMMON' : null)
  if (code) {
    throw new APIError('BAD_REQUEST', { code, message: passwordMessages[code] })
  }
})

/** Tells the owner, who may not be the one who changed it. */
export const reportPasswordChange = createAuthMiddleware(async (ctx) => {
  if (ctx.path !== '/change-password') return
  const result = ctx.context.returned
  if (!result || isAPIError(result)) return
  const { user } = result as { user: { email: string } }
  await ctx.context.runInBackgroundOrAwait(sendPasswordChanged(user.email))
})

export const sendPasswordChanged = (email: string) =>
  sendEmail(
    passwordChangedMessage(
      email,
      new URL('/forgot-password', env.BETTER_AUTH_URL).href,
    ),
  )
