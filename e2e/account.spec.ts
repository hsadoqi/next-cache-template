import { expect, test } from '@playwright/test'

// Uses its own new account: signing out the shared one would break other specs
test.use({ storageState: { cookies: [], origins: [] } })

test('a new member can sign up, is kept out of admin, and can sign out', async ({
  page,
}) => {
  await page.goto('/signup')
  await page.getByLabel('Name').fill('Ada')
  await page.getByLabel('Email').fill(`ada-${Date.now()}@example.com`)
  await page.getByLabel('Password').fill('correct-horse-battery')
  await page.getByRole('button', { name: 'Create account' }).click()

  await expect(page).toHaveURL(/\/dashboard$/)
  await expect(page.getByText('Welcome back, Ada')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Admin' })).toBeHidden()

  await page.goto('/admin')
  await expect(
    page.getByRole('heading', { name: 'You can’t open this page' }),
  ).toBeVisible()

  await page.goto('/dashboard')
  await page.getByRole('button', { name: 'Account menu for Ada' }).click()
  await expect(page.getByRole('menuitem', { name: 'Admin' })).toHaveCount(0)
  await page.getByRole('menuitem', { name: 'Sign out' }).click()
  await expect(page).toHaveURL(/\/signin$/)

  await page.goto('/dashboard')
  await expect(page).toHaveURL(/\/signin\?next=%2Fdashboard$/)
})

test('a wrong password keeps the email and explains', async ({ page }) => {
  await page.goto('/signin')
  await page.getByLabel('Email').fill('nobody@example.com')
  await page.getByLabel('Password').fill('wrong-password')
  await page.getByRole('button', { name: 'Sign in' }).click()

  await expect(page.getByText('Invalid email or password')).toBeVisible()
  await expect(page.getByLabel('Email')).toHaveValue('nobody@example.com')
})

test('a made-up session cookie does not get past the page', async ({
  page,
  baseURL,
}) => {
  await page
    .context()
    .addCookies([
      { name: 'better-auth.session_token', value: 'made-up', url: baseURL! },
    ])
  await page.goto('/dashboard')
  await expect(page).toHaveURL(/\/signin$/)
})
