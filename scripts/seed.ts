// scripts/seed.ts
// Run with tsx --conditions=react-server (pnpm db:seed does): the server files
// it loads import 'server-only', which throws under any other condition.
import { auth } from '../src/server/auth/auth'

// Better Auth stores emails in lowercase, so look for it that way too
const email = (process.env.SEED_EMAIL ?? 'dev@example.com').toLowerCase()
const password = process.env.SEED_PASSWORD ?? 'dev-password-123'

async function main() {
  // Not auth.api.signUpEmail: that emails a link, and nobody can sign in until
  // it's opened. The seeded user is confirmed from the start.
  const { internalAdapter, password: hasher } = await auth.$context

  // Each step only when missing, so running this again is fine and also repairs
  // a user without a password. A password that was changed since is kept.
  const found = await internalAdapter.findUserByEmail(email, {
    includeAccounts: true,
  })
  const id =
    found?.user.id ??
    (
      await internalAdapter.createUser(
        { name: 'Dev', email, emailVerified: true },
        { method: 'admin' },
      )
    ).id

  if (found && !found.user.emailVerified) {
    await internalAdapter.updateUser(id, { emailVerified: true })
  }
  if (!found?.accounts.some((a) => a.providerId === 'credential')) {
    await internalAdapter.linkAccount({
      userId: id,
      accountId: id,
      providerId: 'credential',
      password: await hasher.hash(password),
    })
  }
  console.log(`Seeded ${email}`)
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
