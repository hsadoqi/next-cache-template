import { expect, test } from './test'

test('signed in, the home page and header lead to the app', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Sign in' })).toHaveCount(0)

  await page.getByRole('button', { name: /^Account menu for/ }).click()
  await page.getByRole('menuitem', { name: 'Dashboard' }).click()
  await expect(page).toHaveURL(/\/dashboard$/)

  await page.goto('/')
  await page.getByRole('link', { name: 'Go to dashboard' }).click()
  await expect(page).toHaveURL(/\/dashboard$/)
})

test('signed in, the sign-in pages lead to the dashboard', async ({ page }) => {
  for (const path of ['/signin', '/signup', '/forgot-password']) {
    await page.goto(path)
    await expect(page).toHaveURL(/\/dashboard$/)
  }
})

test('home page follows the OS dark mode preference', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  const background = () =>
    page.evaluate(() => getComputedStyle(document.body).backgroundColor)
  const light = await background()

  await page.emulateMedia({ colorScheme: 'dark' })

  expect(await background()).not.toBe(light)
})

test('an unknown address shows the 404 page', async ({ page }) => {
  await page.goto('/nope')
  await expect(page.getByText('Page not found')).toBeVisible()
})

test.describe('signed out', () => {
  test.use({ storageState: { cookies: [], origins: [] } })

  test('the header links to sign in and sign up', async ({ page }) => {
    await page.goto('/')
    await expect(
      page.getByRole('button', { name: /^Account menu/ }),
    ).toHaveCount(0)

    await page.getByRole('link', { name: 'Sign in' }).click()
    await expect(
      page.getByRole('heading', { level: 1, name: 'Sign in' }),
    ).toBeVisible()
    await page.getByRole('link', { name: 'Sign up' }).click()
    await expect(
      page.getByRole('heading', { level: 1, name: 'Create an account' }),
    ).toBeVisible()
  })

  test('the old and showcase addresses are gone', async ({ request }) => {
    for (const path of [
      '/home',
      '/sign-in',
      '/sign-up',
      '/tasks',
      '/feedback-states',
    ]) {
      expect((await request.get(path)).status(), path).toBe(404)
    }
  })
})
