import { env } from '@/env'
import { findNameProblem, nameMessages } from '@/features/account/name-policy'
import { isCommonPassword } from '@/features/account/password-blocklist/is-common-password'
import {
  findPasswordShapeProblem,
  passwordMessages,
} from '@/features/account/password-policy'
import {
  APIError,
  createAuthMiddleware,
  getAuthoritativeSessionFromCtx,
  isAPIError,
} from 'better-auth/api'
import { passwordChangedMessage } from '../email/messages'
import { sendEmail } from '../email/send-email'

// Where a new password comes in, and what the field is called there
const newPasswordField: Record<string, string> = {
  '/sign-up/email': 'password',
  '/reset-password': 'newPassword',
  '/change-password': 'newPassword',
}

// Where a name comes in. Provider sign-ups take the name from the provider.
const namePaths = new Set(['/sign-up/email', '/update-user'])

/** The forms check too, but only this can't be skipped. */
export const checkInput = createAuthMiddleware(async (ctx) => {
  const name: unknown = ctx.body?.name
  if (namePaths.has(ctx.path) && typeof name === 'string') {
    const code = findNameProblem(name)
    if (code) {
      throw new APIError('BAD_REQUEST', { code, message: nameMessages[code] })
    }
  }

  if (ctx.path === '/change-email') {
    // Better Auth only asks for a session here, so a browser left open would be
    // enough. Without a session it refuses by itself.
    const session = await getAuthoritativeSessionFromCtx(ctx)
    if (!session) return
    const { internalAdapter, password: hasher } = ctx.context
    const account = await internalAdapter.findCredentialAccount(session.user.id)
    // Someone who only signs in with a provider has none to give. The link to
    // their current address still has to be opened.
    if (!account?.password) return
    const given: unknown = ctx.body?.currentPassword
    const correct =
      typeof given === 'string' &&
      given.length <= hasher.config.maxPasswordLength &&
      (await hasher.verify({ hash: account.password, password: given }))
    if (!correct) {
      throw new APIError('BAD_REQUEST', {
        code: 'INVALID_PASSWORD',
        message: 'Invalid password',
      })
    }
    return
  }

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
