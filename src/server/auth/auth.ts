import { env } from '@/env'
import { drizzleAdapter } from '@better-auth/drizzle-adapter'
import { betterAuth } from 'better-auth'
import { nextCookies } from 'better-auth/next-js'
import { db } from '../db/client'
import * as schema from '../db/schema'
import {
  accountExistsMessage,
  approveEmailChangeMessage,
  resetPasswordMessage,
  verifyEmailMessage,
} from '../email/messages'
import { sendEmail } from '../email/send-email'
import { socialProviders } from './social-providers'

const signInUrl = new URL('/signin', env.BETTER_AUTH_URL).href

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: 'pg', schema }),
  emailAndPassword: {
    enabled: true,
    // Also makes sign-up answer the same whether or not the email is taken
    requireEmailVerification: true,
    onExistingUserSignUp: async ({ user }) =>
      sendEmail(accountExistsMessage(user.email, signInUrl)),
    sendResetPassword: async ({ user, url }) =>
      sendEmail(resetPasswordMessage(user.email, url)),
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
  // For provider errors that arrive without knowing which page they came from
  onAPIError: { errorURL: signInUrl },
  plugins: [nextCookies()], // must stay last
})
