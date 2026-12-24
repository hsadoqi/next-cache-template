import {
  accountMenu,
  createAccount,
  emailedLink,
  expect,
  fillSignUp,
  newEmail,
  PASSWORD,
  signedOut,
  signIn,
  subjectsFor,
  test,
} from './test'

// Each test uses its own new account, so none can break another
test.use({ storageState: signedOut })

test('a new member confirms their email, is kept out of admin, and signs out', async ({
  page,
}) => {
  const email = newEmail('ada')
  await fillSignUp(page, 'Ada', email)
  await expect(page.getByText(`We sent a link to ${email}`)).toBeVisible()

  // No way in before the email is confirmed
  await page.goto('/dashboard')
  await expect(page).toHaveURL(/\/signin\?next=/)
  await signIn(page, email)
  await expect(
    page.getByRole('heading', { name: 'Confirm your email first' }),
  ).toBeVisible()

  const link = await emailedLink(email, 'Confirm your email address')
  await page.goto(link)
  await expect(page).toHaveURL(/\/dashboard$/)
  await expect(page.getByText('Welcome back, Ada')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Admin' })).toBeHidden()

  await page.goto('/admin')
  await expect(
    page.getByRole('heading', { name: 'You can’t open this page' }),
  ).toBeVisible()

  await page.goto('/dashboard')
  await accountMenu(page).click()
  await expect(page.getByRole('menuitem', { name: 'Admin' })).toHaveCount(0)
  await page.getByRole('menuitem', { name: 'Sign out' }).click()
  await expect(page).toHaveURL(/\/signin$/)

  // The used link no longer signs anyone in
  await page.goto(link)
  await expect(page).toHaveURL(/\/verify-email\?status=verified$/)
  await expect(page.getByText('Your email is confirmed.')).toBeVisible()
  await expect(accountMenu(page)).toHaveCount(0)
})

test('a mistyped email can be corrected at sign-up and sign-in', async ({
  page,
}) => {
  const typo = newEmail('typo')
  await fillSignUp(page, 'Radia', typo)
  await page.getByRole('button', { name: 'Use a different email' }).click()
  await expect(page.getByLabel('Name')).toHaveValue('Radia')
  await expect(page.getByLabel('Email')).toHaveValue(typo)
  await expect(page.getByLabel('Email')).toBeFocused()

  const email = newEmail('radia')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(PASSWORD)
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByText(`We sent a link to ${email}`)).toBeVisible()

  await page.goto('/signin')
  await signIn(page, email)
  await page.getByRole('button', { name: 'Use a different email' }).click()
  await expect(page.getByLabel('Email')).toBeFocused()
  await expect(page.getByLabel('Password')).toBeVisible()
})

test('signing up with a used email looks the same, and tells its owner', async ({
  page,
}) => {
  const email = await createAccount(page, 'Joan')
  await page.context().clearCookies()

  await fillSignUp(page, 'Mallory', email)
  await expect(page.getByText(`We sent a link to ${email}`)).toBeVisible()
  expect(await emailedLink(email, 'You already have an account')).toMatch(
    /\/signin$/,
  )
})

test('a bad link explains itself, and a new one can be sent', async ({
  page,
}) => {
  const email = newEmail('edith')
  await fillSignUp(page, 'Edith', email)
  await emailedLink(email, 'Confirm your email address')

  await page.goto(
    '/api/auth/verify-email?token=made-up&callbackURL=%2Fverify-email%3Fstatus%3Dverified',
  )
  await expect(page.getByText('That link doesn’t work any more')).toBeVisible()
  await expect(page.getByText('Your email is confirmed')).toHaveCount(0)

  await page.getByLabel('Email').fill(email)
  await page.getByRole('button', { name: 'Send a new link' }).click()
  await expect(page.getByText('a new link is on its way')).toBeVisible()
  await expect
    .poll(async () => (await subjectsFor(email)).length)
    .toBeGreaterThan(1)

  await page.goto(await emailedLink(email, 'Confirm your email address'))
  await expect(page).toHaveURL(/\/dashboard$/)
})

test('a wrong password keeps the email and explains', async ({ page }) => {
  await page.goto('/signin')
  await signIn(page, 'nobody@example.com', 'wrong-password')

  await expect(page.getByText('Invalid email or password')).toBeVisible()
  await expect(page.getByLabel('Email')).toHaveValue('nobody@example.com')
  await expect(page.getByLabel('Password')).toHaveValue('')
})

test('a forgotten password can be replaced, once, and signs out everywhere', async ({
  page,
  browser,
}) => {
  const email = await createAccount(page, 'Mary')

  // Someone else's browser, without a session
  const other = await browser.newPage({ storageState: signedOut })
  await other.goto('/signin')
  await other.getByRole('link', { name: 'Forgot password?' }).click()
  // The sign-in form stays in the page, hidden. Its label must not win.
  await expect(
    other.getByRole('heading', { name: 'Forgot your password?' }),
  ).toBeVisible()
  const emailField = other.getByRole('textbox', { name: 'Email' })
  await other
    .getByText('Email', { exact: true })
    .filter({ visible: true })
    .click()
  await expect(emailField).toBeFocused()
  await emailField.fill(email)
  await other.getByRole('button', { name: 'Email me a link' }).click()
  await expect(other.getByText('a link is on its way')).toBeVisible()

  const link = await emailedLink(email, 'Choose a new password')
  await other.goto(link)
  await other.getByLabel('New password', { exact: true }).fill('new-password-1')
  await other.getByLabel('New password again').fill('something-else')
  await other.getByRole('button', { name: 'Save new password' }).click()
  await expect(other.getByText('The two passwords don’t match.')).toBeVisible()

  await other.getByLabel('New password', { exact: true }).fill('new-password-1')
  await other.getByLabel('New password again').fill('new-password-1')
  await other.getByRole('button', { name: 'Save new password' }).click()
  await expect(other).toHaveURL(/\/signin\?reset=done$/)
  await expect(other.getByText('Password saved.')).toBeVisible()

  await page.goto('/dashboard')
  await expect(page).toHaveURL(/\/signin/)

  await signIn(other, email, PASSWORD)
  await expect(other.getByText('Invalid email or password')).toBeVisible()
  await signIn(other, email, 'new-password-1')
  await expect(other).toHaveURL(/\/dashboard$/)

  await page.goto(link)
  await expect(page.getByText('That link doesn’t work any more')).toBeVisible()
  await page.getByRole('link', { name: 'Get a new link' }).click()
  await expect(page).toHaveURL(/\/forgot-password$/)
  await other.close()
})

test('asking to reset an unknown email says the same and sends nothing', async ({
  page,
}) => {
  const email = newEmail('unknown')
  await page.goto('/forgot-password')
  await page.getByLabel('Email').fill(email)
  await page.getByRole('button', { name: 'Email me a link' }).click()
  await expect(page.getByText('a link is on its way')).toBeVisible()
  await page.waitForTimeout(1_000)
  expect(await subjectsFor(email)).toEqual([])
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
