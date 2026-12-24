import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/feedback-states')
})

test('a toast can be undone', async ({ page }) => {
  await page.getByRole('button', { name: 'Archive note' }).click()
  const toast = page.locator('[data-slot=toast]')
  await expect(toast.getByText('Note archived')).toBeInViewport()

  await toast.getByRole('button', { name: 'Undo' }).click()
  await expect(toast.getByText('Note restored')).toBeInViewport()
})

test('an error toast can be closed with the keyboard', async ({ page }) => {
  await page.getByRole('button', { name: 'Export report' }).click()
  const toast = page.locator('[data-slot=toast]')
  await expect(toast).toBeInViewport()

  // F6 jumps to the toasts. Base UI hides them from screen readers until then,
  // because a live region has already announced the message.
  await page.keyboard.press('F6')
  const close = toast.getByRole('button', { name: 'Close toast' })
  for (let i = 0; i < 3; i++) {
    if (await close.evaluate((el) => el === document.activeElement)) break
    await page.keyboard.press('Tab')
  }
  await expect(close).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(toast).toBeHidden()
})

test('the banner can be dismissed', async ({ page }) => {
  await page.getByRole('button', { name: 'Dismiss offline notice' }).click()
  await expect(page.getByText('You’re offline.')).toBeHidden()
})

test('a dialog closes with Escape and returns focus', async ({ page }) => {
  const trigger = page.getByRole('button', { name: 'Keyboard shortcuts' })
  await trigger.click()
  await expect(page.getByRole('dialog')).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(trigger).toBeFocused()
})

test('a failed delete can be retried from the dialog', async ({ page }) => {
  await page.getByRole('button', { name: 'Delete note' }).click()
  const dialog = page.getByRole('alertdialog')
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused()

  await dialog.getByRole('button', { name: 'Delete permanently' }).click()
  await expect(dialog.getByText('Couldn’t delete this note.')).toBeVisible()

  await dialog.getByRole('button', { name: 'Try again' }).click()
  await expect(dialog).toBeHidden()
  await expect(
    page.locator('[data-slot=toast]').getByText('Note deleted'),
  ).toBeInViewport()
})
