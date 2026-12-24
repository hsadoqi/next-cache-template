import { drizzleAdapter } from '@better-auth/drizzle-adapter'
import { betterAuth } from 'better-auth'
import { nextCookies } from 'better-auth/next-js'
import { db } from './dv'
import * as schema from './schema'

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: 'pg', schema }),
  emailAndPassword: { enabled: true },
  user: {
    additionalFields: {
      // input: false stops people from choosing their own role at sign-up
      role: { type: 'string', defaultValue: 'member', input: false },
    },
  },
  plugins: [nextCookies()], // keep this one last
})
