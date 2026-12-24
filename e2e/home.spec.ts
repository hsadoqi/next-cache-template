import { expect, test } from '@playwright/test'

test('home page shows its heading and empty state', async ({ page }) => {
  await page.goto('/home')

  await expect(
    page.getByRole('heading', { level: 2, name: 'Home', exact: true }),
  ).toBeVisible()
  await expect(
    page.getByRole('heading', { level: 1, name: 'Welcome to the Home Page' }),
  ).toBeVisible()
  await expect(page.getByText('This is a simple empty state.')).toBeVisible()
})

test('home page follows the OS dark mode preference', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/home')
  const background = () =>
    page.evaluate(() => getComputedStyle(document.body).backgroundColor)
  const light = await background()

  await page.emulateMedia({ colorScheme: 'dark' })

  expect(await background()).not.toBe(light)
})
