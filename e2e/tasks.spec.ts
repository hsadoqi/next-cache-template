import { expect, test } from '@playwright/test'

test('a task opens from the list', async ({ page }) => {
  await page.goto('/tasks')
  await page.getByRole('link', { name: 'Sample task' }).click()

  await expect(page).toHaveURL(/\/tasks\/[0-9a-f-]{36}$/)
  await expect(
    page.getByRole('heading', { level: 1, name: 'Sample task' }),
  ).toBeVisible()
})

test('a blank title is rejected', async ({ page }) => {
  await page.goto('/tasks')
  await page.getByLabel('New task').fill('   ')
  await page.getByRole('button', { name: 'Add task' }).click()

  await expect(page.getByText('Title is required')).toBeVisible()
})

test('a task that does not exist shows the 404 page', async ({ page }) => {
  await page.goto('/tasks/42')

  await expect(page.getByText('Page Not Found')).toBeVisible()
})

test.describe('signed out', () => {
  test.use({ storageState: { cookies: [], origins: [] } })

  test('tasks redirect to sign-in, which leads back to tasks', async ({
    page,
  }) => {
    await page.goto('/tasks')
    await expect(page).toHaveURL(/\/sign-in\?next=%2Ftasks$/)

    await page
      .getByLabel('Email')
      .fill(process.env.SEED_EMAIL ?? 'dev@example.com')
    await page
      .getByLabel('Password')
      .fill(process.env.SEED_PASSWORD ?? 'dev-password-123')
    await page.getByRole('button', { name: 'Sign in' }).click()

    await expect(page).toHaveURL(/\/tasks$/)
  })
})
