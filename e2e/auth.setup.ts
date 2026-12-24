import { expect, test as setup } from '@playwright/test'

// Signs in as the user from `pnpm db:seed` and saves the session, so the other
// specs start signed in.
setup('sign in', async ({ request }) => {
  const response = await request.post('/api/auth/sign-in/email', {
    data: {
      email: process.env.SEED_EMAIL ?? 'dev@example.com',
      password: process.env.SEED_PASSWORD ?? 'dev-password-123',
    },
  })
  expect(response.ok(), 'Sign-in failed. Did you run pnpm db:seed?').toBe(true)

  await request.storageState({ path: 'playwright/.auth/user.json' })
})
