// scripts/seed.ts
import { eq } from 'drizzle-orm'
import { auth } from '../src/server/auth/auth'
import { db } from '../src/server/db/client'
import { tasks, user } from '../src/server/db/schema'

const email = process.env.SEED_EMAIL ?? 'dev@example.com'
const password = process.env.SEED_PASSWORD ?? 'dev-password-123'

async function main() {
  const [existing] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, email))
  const userId =
    existing?.id ??
    (await auth.api.signUpEmail({ body: { name: 'Dev', email, password } }))
      .user.id

  // Only when there are none, so running this twice doesn't add duplicates
  if ((await db.$count(tasks, eq(tasks.userId, userId))) === 0) {
    await db.insert(tasks).values({ userId, title: 'Sample task' })
  }
  console.log(`Seeded ${email}`)
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
