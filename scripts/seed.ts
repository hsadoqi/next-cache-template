// scripts/seed.ts
import { eq } from 'drizzle-orm'
import { auth } from '../src/server/auth/auth'
import { db } from '../src/server/db/client'
import { user } from '../src/server/db/schema'

const email = process.env.SEED_EMAIL ?? 'dev@example.com'
const password = process.env.SEED_PASSWORD ?? 'dev-password-123'

async function main() {
  const [existing] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, email))
  if (!existing) {
    await auth.api.signUpEmail({ body: { name: 'Dev', email, password } })
  }
  console.log(`Seeded ${email}`)
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
