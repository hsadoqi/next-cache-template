import {
  accountMenu,
  createAccount,
  emailedLink,
  expect,
  field,
  fillNewPassword,
  fillSignUp,
  NEW_PASSWORD,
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

test('sign-up hides its form until the address needs correcting; sign-in says to confirm', async ({
  page,
}) => {
  const typo = newEmail('typo')
  await fillSignUp(page, 'Radia', typo)
  await expect(page.getByText(`We sent a link to ${typo}`)).toBeVisible()

  // Only the message is left, including no other ways to sign up
  await expect(page.getByRole('textbox')).toHaveCount(0)
  await expect(
    page.getByRole('button', { name: /^Continue with/ }),
  ).toHaveCount(0)

  // Everything typed is still there, so a wrong address is quick to correct
  await page.getByRole('button', { name: 'Use a different address' }).click()
  await expect(field(page, 'Email')).toBeFocused()
  await expect(
    page.getByRole('heading', { name: 'Check your email' }),
  ).toHaveCount(0)
  await expect(field(page, 'Name')).toHaveValue('Radia')
  await expect(field(page, 'Password')).toHaveValue(PASSWORD)
  const email = newEmail('radia')
  await field(page, 'Email').fill(email)
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByText(`We sent a link to ${email}`)).toBeVisible()
  await emailedLink(email, 'Confirm your email address')

  await page.goto('/signin')
  await signIn(page, email)
  await expect(page.getByText(`${email} isn’t confirmed yet`)).toBeVisible()
  await expect(field(page, 'Password')).toHaveValue(PASSWORD)
  await page.getByRole('button', { name: 'Resend link' }).click()
  await expect(page.getByText('a new link is on its way')).toBeVisible()
  await expect.poll(async () => (await subjectsFor(email)).length).toBe(2)

  await page.goto(await emailedLink(email, 'Confirm your email address'))
  await expect(page).toHaveURL(/\/dashboard$/)
})

test('signing up again before confirming gives the account to the inbox owner', async ({
  page,
}) => {
  // A stranger was first, with a password only they know
  const email = newEmail('owner')
  const strangers = 'strangers-own-password'
  await page.request.post('/api/auth/sign-up/email', {
    data: { name: 'Mallory', email, password: strangers },
  })

  // The owner sees what every new member sees
  await fillSignUp(page, 'Grace', email)
  await expect(page.getByText(`We sent a link to ${email}`)).toBeVisible()
  await page.goto(await emailedLink(email, 'Finish creating your account'))
  await fillNewPassword(page, NEW_PASSWORD)
  await page.getByRole('button', { name: 'Save new password' }).click()
  await expect(page).toHaveURL(/\/signin\?reset=done$/)

  await signIn(page, email, strangers)
  await expect(page.getByText('Invalid email or password')).toBeVisible()
  await signIn(page, email, NEW_PASSWORD)
  await expect(page).toHaveURL(/\/dashboard$/)
})

test('the password rules are ticked off while typing', async ({ page }) => {
  await page.goto('/signup')
  const rules = page.getByRole('listitem')
  const password = field(page, 'Password')
  const confirm = field(page, 'Confirm password')

  await password.pressSequentially('short')
  await expect(rules.nth(0)).toContainText('(5 of 15)')
  await expect(rules.nth(0)).toHaveAttribute('data-status', 'pending')

  await password.fill('passwordpassword')
  await expect(rules.nth(0)).toHaveAttribute('data-status', 'met')
  await expect(rules.nth(2)).toHaveAttribute('data-status', 'failed')

  await password.fill(PASSWORD)
  await expect(rules.nth(2)).toHaveAttribute('data-status', 'met')
  await expect(
    page.getByText('The password meets every requirement.'),
  ).toBeAttached()

  await confirm.pressSequentially('corr')
  await expect(page.getByText(/^The passwords/)).toHaveCount(0)
  await confirm.pressSequentially('x')
  await expect(page.getByText('The passwords don’t match.')).toBeVisible()
  await confirm.fill(PASSWORD)
  await expect(page.getByText('The passwords match.')).toBeVisible()

  await expect(password).toHaveAttribute('type', 'password')
  await page.getByRole('button', { name: 'Show password', exact: true }).click()
  await expect(password).toHaveAttribute('type', 'text')
})

test('an empty form points at each field, and stops once it is edited', async ({
  page,
}) => {
  await page.goto('/signup')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(field(page, 'Name')).toBeFocused()
  await expect(page.locator('[aria-invalid="true"]')).toHaveCount(4)
  await expect(page.getByText('Enter your name.')).toBeVisible()

  await field(page, 'Name').fill('Ada')
  await expect(page.getByText('Enter your name.')).toHaveCount(0)
  await expect(page.locator('[aria-invalid="true"]')).toHaveCount(3)
  await expect(field(page, 'Name')).toBeFocused()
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

  await field(page, 'Email').fill(email)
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
  await expect(field(page, 'Email')).toHaveValue('nobody@example.com')
  await expect(field(page, 'Password')).toHaveValue('wrong-password')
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
  await fillNewPassword(other, NEW_PASSWORD)
  await field(other, 'Confirm new password').fill('something-else')
  await other.getByRole('button', { name: 'Save new password' }).click()
  await expect(other.getByText('The passwords don’t match.')).toHaveCount(1)
  await expect(field(other, 'Confirm new password')).toBeFocused()

  await field(other, 'Confirm new password').fill(NEW_PASSWORD)
  await other.getByRole('button', { name: 'Save new password' }).click()
  await expect(other).toHaveURL(/\/signin\?reset=done$/)
  await expect(other.getByText('Password saved.')).toBeVisible()
  await emailedLink(email, 'Your account has a new password')

  await page.goto('/dashboard')
  await expect(page).toHaveURL(/\/signin/)

  await signIn(other, email, PASSWORD)
  await expect(other.getByText('Invalid email or password')).toBeVisible()
  await signIn(other, email, NEW_PASSWORD)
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
  await field(page, 'Email').fill(email)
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
  await expect(page).toHaveURL(/\/signin\?ended=1$/)
  await expect(page.getByText('Your session ended.')).toBeVisible()
})
