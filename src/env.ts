import 'server-only'
import { z } from 'zod'

// An empty value in .env ("GOOGLE_CLIENT_ID=") counts as not set
const optional = z
  .string()
  .optional()
  .transform((value) => value || undefined)

// "10.0.0.0/8, 203.0.113.7" as a list
const addresses = z
  .string()
  .default('')
  .transform((value) => value.split(',').map((item) => item.trim()))
  .transform((items) => items.filter(Boolean))
  .pipe(z.array(z.union([z.ipv4(), z.ipv6(), z.cidrv4(), z.cidrv6()])))

const schema = z
  .object({
    DATABASE_URL: z.url(),
    BETTER_AUTH_SECRET: z.string().min(32),
    BETTER_AUTH_URL: z.url(),
    SMTP_URL: z.url({ protocol: /^smtps?$/ }),
    EMAIL_FROM: z.string().min(1),
    TRUSTED_PROXIES: addresses,
    GOOGLE_CLIENT_ID: optional,
    GOOGLE_CLIENT_SECRET: optional,
    GITHUB_CLIENT_ID: optional,
    GITHUB_CLIENT_SECRET: optional,
  })
  .refine((env) => !env.GOOGLE_CLIENT_ID === !env.GOOGLE_CLIENT_SECRET, {
    error: 'Set both GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET, or neither',
  })
  .refine((env) => !env.GITHUB_CLIENT_ID === !env.GITHUB_CLIENT_SECRET, {
    error: 'Set both GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET, or neither',
  })

export const env = schema.parse(process.env)
