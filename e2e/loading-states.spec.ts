import { expect, test } from '@playwright/test'

test('a loading button keeps its width and focus', async ({ page }) => {
  await page.goto('/loading-states')
  const button = page.getByRole('button', { name: 'Save changes' })
  const before = await button.boundingBox()

  await button.focus()
  await page.keyboard.press('Enter')

  await expect(button).toHaveAttribute('aria-busy', 'true')
  expect((await button.boundingBox())?.width).toBe(before?.width)
  await expect(button).toBeFocused()
  await expect(button).not.toHaveAttribute('aria-busy')
})

test('a slow section streams in after the page', async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName === 'webkit',
    'WebKit does not paint a first page load until the whole response arrives',
  )
  await page.goto('/loading-states', { waitUntil: 'commit' })
  await expect(page.getByText('Loading recent activity…')).toBeVisible()
  await expect(page.getByText('Invoice paid')).toBeVisible()
  await expect(page.getByText('Loading recent activity…')).toBeHidden()
})

test('navigating to a slow page shows the route loading screen', async ({
  page,
}) => {
  await page.goto('/loading-states')
  await page.getByRole('link', { name: 'Open a slow page' }).click()

  await expect(page.getByText('Loading page…')).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'The slow page is ready' }),
  ).toBeVisible()
  await expect(page.getByText('Loading page…')).toBeHidden()
})
