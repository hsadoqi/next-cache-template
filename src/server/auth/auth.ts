import { env } from '@/env'
import { PASSWORD_MAX, PASSWORD_MIN } from '@/features/account/password-policy'
import { drizzleAdapter } from '@better-auth/drizzle-adapter'
import { betterAuth } from 'better-auth'
import { nextCookies } from 'better-auth/next-js'
import { after } from 'next/server'
import 'server-only'
import { db } from '../db/client'
import * as schema from '../db/schema'
import {
  approveEmailChangeMessage,
  finishSignUpMessage,
  resetPasswordMessage,
  verifyEmailMessage,
} from '../email/messages'
import { sendEmail } from '../email/send-email'
import { answerExistingSignUp } from './existing-sign-up'
import {
  checkPasswords,
  reportPasswordChange,
  sendPasswordChanged,
} from './password-hooks'
import { socialProviders } from './social-providers'

const signInUrl = new URL('/signin', env.BETTER_AUTH_URL).href

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: 'pg', schema }),
  emailAndPassword: {
    enabled: true,
    // Also makes sign-up answer the same whether or not the email is taken
    requireEmailVerification: true,
    onExistingUserSignUp: async ({ user }) => answerExistingSignUp(user),
    sendResetPassword: async ({ user, url }) =>
      sendEmail(
        user.emailVerified
          ? resetPasswordMessage(user.email, url)
          : finishSignUpMessage(user.email, url),
      ),
    onPasswordReset: async ({ user }) => {
      if (user.emailVerified) {
        after(() => sendPasswordChanged(user.email))
        return
      }
      // Only the owner of the address could open the link, so that confirms it
      const { internalAdapter } = await auth.$context
      await internalAdapter.updateUser(user.id, { emailVerified: true })
    },
    // password-hooks.ts has the real rules. These only stop Better Auth's own
    // limits, which count an emoji as two, from refusing what those allow.
    minPasswordLength: PASSWORD_MIN,
    maxPasswordLength: PASSWORD_MAX * 4,
    // Whoever knew the old password is signed out too
    revokeSessionsOnPasswordReset: true,
  },
  emailVerification: {
    sendVerificationEmail: async ({ user, url }) =>
      sendEmail(verifyEmailMessage(user.email, url)),
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
  },
  socialProviders,
  account: { encryptOAuthTokens: true },
  user: {
    additionalFields: {
      // input: false stops people from choosing their own role at sign-up
      role: { type: 'string', defaultValue: 'member', input: false },
    },
    changeEmail: {
      enabled: true,
      sendChangeEmailConfirmation: async ({ user, newEmail, url }) =>
        sendEmail(approveEmailChangeMessage(user.email, newEmail, url)),
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 days
    updateAge: 60 * 60 * 24, // extend at most once a day
  },
  // Only runs in production. In the database, so every server shares the counts
  // and a restart doesn't clear them.
  rateLimit: { storage: 'database' },
  advanced: {
    ipAddress: { trustedProxies: env.TRUSTED_PROXIES },
    // Emails go out after the reply. Waiting for them would make the reply
    // slower for some addresses, which tells who has an account. Next's
    // request lifetime keeps this work alive, but it is not a durable queue.
    backgroundTasks: { handler: (promise) => after(promise) },
  },
  hooks: { before: checkPasswords, after: reportPasswordChange },
  // For provider errors that arrive without knowing which page they came from
  onAPIError: { errorURL: signInUrl },
  plugins: [nextCookies()], // must stay last
})
