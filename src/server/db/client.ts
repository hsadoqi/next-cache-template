import { env } from '@/env'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'

// No 'server-only' here: scripts/seed.ts also imports this file outside Next.

// Hot reload re-runs this module, so dev reuses one pool instead of leaking
// connections on every save.
const globalForDb = globalThis as typeof globalThis & { dbPool?: Pool }

const pool =
  globalForDb.dbPool ?? new Pool({ connectionString: env.DATABASE_URL })

if (process.env.NODE_ENV !== 'production') globalForDb.dbPool = pool

export const db = drizzle({ client: pool })
