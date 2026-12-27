import type { Page } from '@playwright/test'
import { randomInt } from 'node:crypto'
import {
  accountMenu,
  createAccount,
  emailedLink,
  expect,
  field,
  fillNewPassword,
  newEmail,
  PASSWORD,
  signedOut,
  signIn,
  test,
} from './test'

test.use({ storageState: signedOut })

const person = (email: string, more = {}) => ({
  id: randomInt(1e9),
  name: 'Octavia',
  email,
  verified: true,
  ...more,
})

/** Makes the provider's own page send this person, or a refusal, straight back. */
async function answerAs(
  page: Page,
  answer: ReturnType<typeof person> | 'cancel',
) {
  await page.unrouteAll()
  await page.route(
    /^https:\/\/(github\.com|accounts\.google\.com)\//,
    (route) => {
      const { searchParams } = new URL(route.request().url())
      const back = new URL(searchParams.get('redirect_uri')!)
      back.searchParams.set('state', searchParams.get('state')!)
      if (answer === 'cancel') back.searchParams.set('error', 'access_denied')
      else {
        const code = Buffer.from(JSON.stringify(answer)).toString('base64url')
        back.searchParams.set('code', code)
      }
      return route.fulfill({
        contentType: 'text/html',
        body: `<script>location.replace(${JSON.stringify(back.href)})</script>`,
      })
    },
  )
}

test('a provider-only member confirms an email change through both inboxes', async ({
  page,
}) => {
  const email = newEmail('grace')
  const next = newEmail('grace-new')
  await answerAs(page, person(email))
  await page.goto('/account')
  await page.getByRole('button', { name: 'Continue with Google' }).click()
  await expect(page).toHaveURL(/\/account$/)

  await page.getByRole('button', { name: 'Change email' }).click()
  await expect(field(page, 'New email')).toBeVisible()
  await expect(field(page, 'Current password')).toHaveCount(0)
  await field(page, 'New email').fill(next)
  await page.getByRole('button', { name: 'Change email' }).click()

  await page.goto(await emailedLink(email, 'Approve your new email address'))
  await page.goto(await emailedLink(next, 'Confirm your email address'))
  await expect(page.getByText(next, { exact: true })).toBeVisible()
})

for (const name of ['Google', 'GitHub']) {
  test(`${name}: join, set a password, disconnect and connect again`, async ({
    page,
  }) => {
    const email = newEmail('octavia')
    await answerAs(page, person(email))
    await page.goto('/account')
    await page.getByRole('button', { name: `Continue with ${name}` }).click()
    await expect(page).toHaveURL(/\/account$/)
    await expect(accountMenu(page)).toHaveText('Octavia')

    // The only way in can't be removed
    const disconnect = page.getByRole('button', { name: `Disconnect ${name}` })
    await expect(disconnect).toBeDisabled()

    await page.getByRole('button', { name: 'Email me a link' }).click()
    await page.goto(await emailedLink(email, 'Choose a new password'))
    await fillNewPassword(page, PASSWORD)
    await page.getByRole('button', { name: 'Save new password' }).click()
    await expect(page).toHaveURL(/\/signin\?reset=done$/)
    await signIn(page, email)
    await expect(page).toHaveURL(/\/dashboard$/)

    await page.goto('/account')
    await disconnect.click()
    await expect(page.getByText(`${name} disconnected`)).toBeVisible()
    await page.getByRole('button', { name: `Connect ${name}` }).click()
    await expect(page.getByText('Connected. You can sign in')).toBeVisible()
    await expect(disconnect).toBeEnabled()
  })
}

test('a refusal explains itself and keeps the page asked for', async ({
  page,
}) => {
  await answerAs(page, 'cancel')
  await page.goto('/signin?next=%2Faccount')
  await page.getByRole('button', { name: 'Continue with GitHub' }).click()
  await expect(page.getByText('You cancelled')).toBeVisible()

  await answerAs(page, person(newEmail('unchecked'), { verified: false }))
  await page.goto('/signin?next=%2Faccount')
  await page.getByRole('button', { name: 'Continue with GitHub' }).click()
  await expect(
    page.getByText('Confirm your email address with that provider'),
  ).toBeVisible()
  await expect(accountMenu(page)).toHaveCount(0)

  await answerAs(page, person(newEmail('accepted')))
  await page.getByRole('button', { name: 'Continue with GitHub' }).click()
  await expect(page).toHaveURL(/\/account$/)
})

test('a failure while signing up comes back to sign-up', async ({ page }) => {
  await answerAs(page, person(newEmail('broken'), { badCode: true }))
  await page.goto('/signup')
  await page.getByRole('button', { name: 'Continue with Google' }).click()
  await expect(page).toHaveURL(/\/signup\?error=/)
  await expect(page.getByText('That didn’t work')).toBeVisible()
})

test('only an account with the same email can be connected, to one user', async ({
  page,
}) => {
  const email = await createAccount(page, 'Linus')
  await page.goto('/account')
  await answerAs(page, person(newEmail('other')))
  await page.getByRole('button', { name: 'Connect GitHub' }).click()
  await expect(page.getByText('uses a different email address')).toBeVisible()

  await answerAs(page, person(email))
  await page.getByRole('button', { name: 'Connect GitHub' }).click()
  await expect(page.getByText('Connected. You can sign in')).toBeVisible({
    timeout: 15_000,
  })
  await expect(
    page.getByRole('button', { name: 'Disconnect GitHub' }),
  ).toBeEnabled()
})

test('someone who signed up with your email first gains nothing', async ({
  page,
}) => {
  const email = newEmail('victim')
  await page.request.post('/api/auth/sign-up/email', {
    data: { name: 'Mallory', email, password: 'attackers-password' },
  })
  await answerAs(page, person(email))
  await page.goto('/signin')
  await page.getByRole('button', { name: 'Continue with GitHub' }).click()
  await expect(page.getByText('You already have an account')).toBeVisible()
})
