import {
  accountMenu,
  createAccount,
  expect,
  signedOut,
  signIn,
  test,
} from './test'

// Signs in for itself: signing out the shared session would break other specs
test.use({ storageState: signedOut })

const seedEmail = process.env.SEED_EMAIL ?? 'dev@example.com'
const seedPassword = process.env.SEED_PASSWORD ?? 'dev-password-123'

test('signing in returns to the page asked for, and lasts', async ({
  page,
  context,
}) => {
  await page.goto('/dashboard?from=email')
  await expect(page).toHaveURL(/\/signin\?next=%2Fdashboard%3Ffrom%3Demail$/)
  await signIn(page, seedEmail, seedPassword)
  await expect(page).toHaveURL(/\/dashboard\?from=email$/)

  for (let i = 0; i < 3; i++) {
    await page.reload()
    await expect(page).toHaveURL(/\/dashboard\?from=email$/)
    await expect(accountMenu(page)).toBeVisible()
  }

  const tab = await context.newPage()
  await tab.goto('/')
  await expect(accountMenu(tab)).toBeVisible()

  // An expiry date is what keeps the cookie after the browser closes
  const cookie = (await context.cookies()).find((c) =>
    c.name.endsWith('session_token'),
  )
  expect(cookie?.httpOnly).toBe(true)
  const daysLeft = ((cookie?.expires ?? 0) - Date.now() / 1000) / 86_400
  expect(daysLeft).toBeGreaterThan(29)
})

test('signing out lasts, even with the Back button or the old cookie', async ({
  page,
  context,
}) => {
  await createAccount(page, 'Grace')
  const oldCookies = await context.cookies()

  await accountMenu(page).click()
  await page.getByRole('menuitem', { name: 'Sign out' }).click()
  await expect(page).toHaveURL(/\/signin$/)

  await page.reload()
  await expect(page.getByRole('link', { name: 'Sign up' })).toBeVisible()
  await expect(accountMenu(page)).toHaveCount(0)

  await page.goBack()
  await expect(page).toHaveURL(/\/signin/)
  await expect(page.getByText(/^Welcome back/)).toHaveCount(0)

  // The session is deleted on the server, not only forgotten by the browser
  await context.addCookies(oldCookies)
  await page.goto('/dashboard')
  await expect(page).toHaveURL(/\/signin\?ended=1$/)
})

test('without "Keep me signed in", the cookie ends with the browser', async ({
  page,
  context,
}) => {
  await page.goto('/signin')
  const remember = page.getByRole('checkbox', { name: 'Keep me signed in' })
  await expect(remember).toBeChecked()
  await remember.click()
  await signIn(page, seedEmail, 'wrong-password')
  await expect(page.getByText('Invalid email or password')).toBeVisible()
  // A failed attempt must not quietly turn it back on
  await expect(remember).not.toBeChecked()

  await signIn(page, seedEmail, seedPassword)
  await expect(page).toHaveURL(/\/dashboard$/)
  await expect(page.getByText(/^Welcome back/)).toBeVisible()
  const cookie = (await context.cookies()).find((c) =>
    c.name.endsWith('session_token'),
  )
  expect(cookie?.expires).toBe(-1)
})
