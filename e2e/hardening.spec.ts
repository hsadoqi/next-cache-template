import type { Locator } from '@playwright/test'
import { baseURL } from './env'
import {
  accountMenu,
  createAccount,
  emailedLink,
  expect,
  field,
  fillNewPassword,
  NEW_PASSWORD,
  newEmail,
  PASSWORD,
  signedOut,
  signIn,
  sql,
  subjectsFor,
  test,
} from './test'

test.use({ storageState: signedOut })

test('sign-up returns to the page asked for, through the email', async ({
  page,
}) => {
  await page.goto('/account?from=mail')
  await followWithNext(page.getByRole('link', { name: 'Create one' }))
  await expect(page).toHaveURL(/\/signup\?next=%2Faccount%3Ffrom%3Dmail$/)

  const email = newEmail('next')
  await field(page, 'Name').fill('Next')
  await field(page, 'Email').fill(email)
  await fillNewPassword(page, PASSWORD, 'Password')
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.goto(await emailedLink(email, 'Confirm your email address'))
  await expect(page).toHaveURL(/\/account\?from=mail$/)

  // Already signed in: straight there, but never to another site
  await page.goto('/signin?next=%2Faccount')
  await expect(page).toHaveURL(/\/account$/)
  await page.goto('/signin?next=https%3A%2F%2Fevil.example')
  await expect(page).toHaveURL(/\/dashboard$/)
})

test('a password reset returns to the page asked for', async ({ page }) => {
  const email = await createAccount(page, 'Reset')
  await page.context().clearCookies()
  await page.goto('/account')
  await followWithNext(page.getByRole('link', { name: 'Forgot password?' }))
  await expect(page).toHaveURL(/\/forgot-password\?next=%2Faccount$/)
  await field(page, 'Email').fill(email)
  await page.getByRole('button', { name: 'Email me a link' }).click()
  await page.goto(await emailedLink(email, 'Choose a new password'))
  await fillNewPassword(page, NEW_PASSWORD)
  await page.getByRole('button', { name: 'Save new password' }).click()
  await expect(page).toHaveURL(/\/signin\?reset=done&next=%2Faccount$/)
  await signIn(page, email, NEW_PASSWORD)
  await expect(page).toHaveURL(/\/account$/)
})

test('a session ended elsewhere closes the page, and signing in returns to it', async ({
  page,
}) => {
  const email = await createAccount(page, 'Ended')
  await page.goto('/account?tab=1')
  await expect(field(page, 'Name')).toBeVisible()
  await page.waitForLoadState('networkidle')
  await endSessions(email)

  // Better Auth asks again on return to the tab, but at most every 5 seconds
  await expect(async () => {
    await page.evaluate(() =>
      document.dispatchEvent(new Event('visibilitychange')),
    )
    await expect(page).toHaveURL(/\/signin/, { timeout: 500 })
  }).toPass()
  await expect(page).toHaveURL(/\/signin\?ended=1&next=%2Faccount%3Ftab%3D1$/)
  await expect(page.getByText('Your session ended.')).toBeVisible()
  await expect(accountMenu(page)).toHaveCount(0)
  await signIn(page, email)
  await expect(page).toHaveURL(/\/account\?tab=1$/)

  // The same when it is noticed on the next click
  await endSessions(email)
  await page.getByRole('link', { name: 'Dashboard' }).click()
  await expect(page).toHaveURL(/\/signin/)
})

test('disconnecting asks for a recent sign-in', async ({ page }) => {
  const email = await createAccount(page, 'Old')
  await sql(
    `insert into account (id, account_id, provider_id, user_id)
     select 'gh-' || id, id, 'github', id from "user" where email = $1`,
    [email],
  )
  await sql(
    `update session set created_at = now() - interval '2 days'
     where user_id = (select id from "user" where email = $1)`,
    [email],
  )
  await page.goto('/account')
  await page.getByRole('button', { name: 'Disconnect GitHub' }).click()
  await expect(page.getByText('You signed in a while ago')).toBeVisible()
})

test('too many attempts are stopped, even with a faked address', async ({
  request,
}) => {
  const attempt = async (address: string) =>
    (
      await request.post('/api/auth/sign-in/email', {
        data: { email: 'nobody@example.com', password: 'wrong-password' },
        headers: { 'x-forwarded-for': address },
      })
    ).status()
  // What the visitor claims, the real address, then our own proxy (see env.ts)
  const real = `198.51.100.${Date.now() % 250}`
  const statuses = []
  for (let i = 1; i <= 5; i++) {
    statuses.push(await attempt(`10.9.9.${i}, ${real}, 192.0.2.1`))
  }
  expect(statuses).toEqual([401, 401, 401, 429, 429])

  // Counted in the database, so all servers share it
  const rows = await sql('select count from rate_limit where key like $1', [
    `${real}|%`,
  ])
  expect(rows).toEqual([{ count: 3 }])
})

test('the forms explain too many attempts and a lost connection', async ({
  page,
  context,
}) => {
  await page.goto('/signin')
  for (let i = 0; i < 4; i++) {
    const reply = page.waitForResponse('**/sign-in/email')
    await signIn(page, 'nobody@example.com', 'wrong-password')
    await reply
    await expect(page.locator('[data-pending]')).toHaveCount(0)
  }
  await expect(page.getByText('Too many attempts')).toBeVisible()

  await context.setOffline(true)
  await signIn(page, 'nobody@example.com', 'wrong-password')
  await expect(page.getByText('Couldn’t reach the server')).toBeVisible()
})

test('nobody can choose their role, or use our links to reach another site', async ({
  request,
}) => {
  const email = newEmail('role')
  const signUp = await request.post('/api/auth/sign-up/email', {
    data: { name: 'R', email, password: PASSWORD, role: 'admin' },
  })
  expect(signUp.ok()).toBe(true)
  expect(
    await sql('select role from "user" where email = $1', [email]),
  ).toEqual([{ role: 'member' }])

  const reset = await request.post('/api/auth/request-password-reset', {
    data: { email, redirectTo: 'https://evil.example/x' },
    headers: { origin: baseURL },
  })
  expect(reset.status()).toBe(403)

  const page = await request.get('/signin')
  expect(page.headers()['content-security-policy']).toContain(
    "frame-ancestors 'none'",
  )
})

test('the server refuses weak passwords, whatever the form does', async ({
  request,
}) => {
  const refusal = async (password: string) => {
    const reply = await request.post('/api/auth/sign-up/email', {
      data: { name: 'W', email: newEmail('weak'), password },
      // Each from its own address: only three are allowed in a row
      headers: { 'x-forwarded-for': `10.8.8.${password.length}` },
    })
    return reply.ok() ? null : (await reply.json()).code
  }
  expect(await refusal('fourteen-chars')).toBe('PASSWORD_TOO_SHORT')
  expect(await refusal('PasswordPassword')).toBe('PASSWORD_COMMON')
  expect(await refusal('a'.repeat(20))).toBe('PASSWORD_COMMON')
  expect(await refusal('ab'.repeat(65))).toBe('PASSWORD_TOO_LONG')
  // 128 characters, though JavaScript counts 256
  expect(await refusal('🐎🔋'.repeat(64))).toBe(null)
})

test('the server refuses a name that is too long, whatever the form does', async ({
  request,
}) => {
  const tooLong = 'n'.repeat(101)
  const signUp = await request.post('/api/auth/sign-up/email', {
    data: { name: tooLong, email: newEmail('long'), password: PASSWORD },
  })
  expect(signUp.status()).toBe(400)
  expect((await signUp.json()).code).toBe('NAME_TOO_LONG')

  // As the user from pnpm db:seed. The request is refused, so nothing changes.
  const signIn = await request.post('/api/auth/sign-in/email', {
    data: { email: 'dev@example.com', password: 'dev-password-123' },
  })
  expect(signIn.ok()).toBe(true)
  const rename = await request.post('/api/auth/update-user', {
    data: { name: tooLong },
    headers: { origin: baseURL },
  })
  expect(rename.status()).toBe(400)
  expect((await rename.json()).code).toBe('NAME_TOO_LONG')
})

test('the server wants the password for a new email, whatever the form does', async ({
  page,
}) => {
  const email = await createAccount(page, 'Open')
  for (const currentPassword of [undefined, 'not-my-password']) {
    const reply = await page.request.post('/api/auth/change-email', {
      data: { newEmail: newEmail('thief'), currentPassword },
      headers: { origin: baseURL },
    })
    expect(reply.status()).toBe(400)
    expect((await reply.json()).code).toBe('INVALID_PASSWORD')
  }
  expect(await subjectsFor(email)).toEqual(['Confirm your email address'])
})

test('signing out in one tab closes the other', async ({ page, context }) => {
  await createAccount(page, 'Tabs')
  const other = await context.newPage()
  await other.goto('/account')
  await expect(accountMenu(other)).toBeVisible()
  await other.waitForLoadState('networkidle')

  await accountMenu(page).click()
  await page.getByRole('menuitem', { name: 'Sign out' }).click()
  await expect(page).toHaveURL(/\/signin$/)
  await expect(other).toHaveURL(/\/signin\?ended=1&next=%2Faccount$/)
})

/** The page is prebuilt with a plain link; the return address comes just after. */
async function followWithNext(link: Locator) {
  await expect(link).toHaveAttribute('href', /next=/)
  await link.click()
}

function endSessions(email: string) {
  return sql(
    'delete from session where user_id = (select id from "user" where email = $1)',
    [email],
  )
}
