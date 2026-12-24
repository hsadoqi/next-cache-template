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
