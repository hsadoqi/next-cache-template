// scripts/seed.ts
import { eq } from 'drizzle-orm'
import { auth } from '../src/server/auth/auth'
import { db } from '../src/server/db/client'
import { user } from '../src/server/db/schema'

// Better Auth stores emails in lowercase, so look for it that way too
const email = (process.env.SEED_EMAIL ?? 'dev@example.com').toLowerCase()
const password = process.env.SEED_PASSWORD ?? 'dev-password-123'

async function main() {
  // Not auth.api.signUpEmail: that emails a link, and nobody can sign in until
  // it's opened. The seeded user is confirmed from the start.
  const { internalAdapter, password: hasher } = await auth.$context

  // Only when missing, so running this twice is fine
  if ((await db.$count(user, eq(user.email, email))) === 0) {
    const { id } = await internalAdapter.createUser(
      { name: 'Dev', email, emailVerified: true },
      { method: 'admin' },
    )
    await internalAdapter.linkAccount({
      userId: id,
      accountId: id,
      providerId: 'credential',
      password: await hasher.hash(password),
    })
  } else {
    // Seeded before sign-in required a confirmed email
    await db
      .update(user)
      .set({ emailVerified: true })
      .where(eq(user.email, email))
  }
  console.log(`Seeded ${email}`)
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
