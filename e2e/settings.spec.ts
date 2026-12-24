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
  subjectsFor,
  test,
} from './test'

test.use({ storageState: signedOut })

test('a new name shows in the header at once and stays', async ({ page }) => {
  await createAccount(page, 'Hedy')
  await page.goto('/account')
  await field(page, 'Name').fill('Hedy Lamarr')
  await page.getByRole('button', { name: 'Save name' }).click()
  await expect(page.getByText('Name saved.')).toBeVisible()
  await expect(accountMenu(page)).toHaveText('Hedy Lamarr')

  await page.reload()
  await expect(field(page, 'Name')).toHaveValue('Hedy Lamarr')

  await field(page, 'Name').fill('   ')
  await page.getByRole('button', { name: 'Save name' }).click()
  await expect(page.getByText('Enter your name.')).toBeVisible()
})

test('changing the password checks the old one and signs out other devices', async ({
  page,
  browser,
}) => {
  const email = await createAccount(page, 'Lise')
  const other = await browser.newPage({ storageState: signedOut })
  await other.goto('/signin')
  await signIn(other, email)
  await expect(other).toHaveURL(/\/dashboard$/)

  const change = async (current: string) => {
    await field(page, 'Current password').fill(current)
    await fillNewPassword(page, NEW_PASSWORD)
    await page.getByRole('button', { name: 'Change password' }).click()
  }
  await page.goto('/account')
  await change('not-my-password')
  await expect(
    page.getByText('That isn’t your current password.'),
  ).toBeVisible()
  await change(PASSWORD)
  await expect(page.getByText('Password changed.')).toBeVisible()
  await expect(field(page, 'Current password')).toHaveValue('')
  await expect(field(page, 'New password')).toHaveValue('')
  await emailedLink(email, 'Your account has a new password')

  await other.goto('/dashboard')
  await expect(other).toHaveURL(/\/signin/)
  await page.goto('/dashboard')
  await expect(page.getByText('Welcome back, Lise')).toBeVisible()

  await signIn(other, email, NEW_PASSWORD)
  await expect(other).toHaveURL(/\/dashboard$/)
  await other.close()
})

test('a new email needs a link from the old address, then the new one', async ({
  page,
}) => {
  const email = await createAccount(page, 'Emmy')
  const next = newEmail('emmy-new')
  await page.goto('/account')

  await field(page, 'New email').fill(email)
  await page.getByRole('button', { name: 'Change email' }).click()
  await expect(
    page.getByText('That’s already your email address.'),
  ).toBeVisible()

  await field(page, 'New email').fill(next)
  await page.getByRole('button', { name: 'Change email' }).click()
  await expect(page.getByText(`we sent a link to ${email}`)).toBeVisible()

  await page.goto(await emailedLink(email, 'Approve your new email address'))
  await expect(page.getByText('Thanks, that link worked')).toBeVisible()
  await expect(page.getByText(`You sign in with ${email}`)).toBeVisible()

  await page.goto(await emailedLink(next, 'Confirm your email address'))
  await expect(page.getByText(`You sign in with ${next}`)).toBeVisible()

  await page.context().clearCookies()
  await page.goto('/signin')
  await signIn(page, next)
  await expect(page).toHaveURL(/\/dashboard$/)
})

test('a new email that is taken is not given away, and nothing is promised', async ({
  page,
}) => {
  const taken = await createAccount(page, 'Rosalind')
  await page.context().clearCookies()
  const email = await createAccount(page, 'Chien')

  await page.goto('/account')
  await field(page, 'New email').fill(taken)
  await page.getByRole('button', { name: 'Change email' }).click()
  await expect(
    page.getByText('If that address isn’t already in use'),
  ).toBeVisible()
  await page.waitForTimeout(1_000)
  expect(await subjectsFor(email)).toEqual(['Confirm your email address'])
})

test('a provider that failed explains itself without repeating the address', async ({
  page,
}) => {
  await page.goto('/signin?error=access_denied')
  await expect(page.getByText('You cancelled')).toBeVisible()
  await page.goto('/signin?error=Call+555-0100')
  await expect(page.getByText('That didn’t work.')).toBeVisible()
  await expect(page.getByText('555-0100')).toHaveCount(0)
})
