import { env } from '@/env'
import type { Provider } from '@/features/account/providers'
import type { BetterAuthOptions } from 'better-auth'

// requireEmailVerification: a provider account whose email the provider never
// checked must not get into, or claim, an account here.
export const socialProviders = {
  ...(env.GOOGLE_CLIENT_ID && {
    google: {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
      requireEmailVerification: true,
    },
  }),
  ...(env.GITHUB_CLIENT_ID && {
    github: {
      clientId: env.GITHUB_CLIENT_ID,
      clientSecret: env.GITHUB_CLIENT_SECRET,
      requireEmailVerification: true,
    },
  }),
} satisfies BetterAuthOptions['socialProviders']

/** The providers with credentials in the environment: the buttons to show. */
export const enabledProviders = Object.keys(socialProviders) as Provider[]
