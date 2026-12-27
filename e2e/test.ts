import { test as base, expect, type Page } from '@playwright/test'
import { randomInt, randomUUID } from 'node:crypto'
import { Client } from 'pg'
import { mailbox, testEnv } from './env'

export { expect }

/**
 * Better Auth allows an address only a few sign-ins or emails in a row, so each
 * test pretends to come from its own address.
 */
export const test = base.extend({
  extraHTTPHeaders: async ({}, provide) => {
    const part = () => randomInt(1, 255)
    await provide({ 'x-forwarded-for': `10.${part()}.${part()}.${part()}` })
  },
})

export const signedOut = { cookies: [], origins: [] }
export const PASSWORD = 'correct-horse-battery'
export const newEmail = (name: string) => `${name}-${randomUUID()}@example.com`

export const NEW_PASSWORD = 'another-horse-battery'

/**
 * A field on the open page. Next keeps the page before it in the document,
 * hidden, and only a search by role leaves that one out.
 */
export const field = (page: Page, name: string) =>
  page.getByRole('textbox', { name, exact: true })

export async function fillNewPassword(
  page: Page,
  password: string,
  label = 'New password',
) {
  await field(page, label).fill(password)
  await field(page, `Confirm ${label.toLowerCase()}`).fill(password)
}

export const accountMenu = (page: Page) =>
  page.getByRole('button', { name: /^Account menu for/ })

/** For what can't be done through the app, like making a session look old. */
export async function sql(query: string, values: unknown[]) {
  const client = new Client({ connectionString: testEnv.DATABASE_URL })
  await client.connect()
  try {
    return (await client.query(query, values)).rows
  } finally {
    await client.end()
  }
}

export async function subjectsFor(to: string): Promise<string[]> {
  const url = `${mailbox}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}`
  const { messages } = await (await fetch(url)).json()
  return messages.map((message: { Subject: string }) => message.Subject)
}

/** Waits for the newest email with this subject and returns the link in it. */
export async function emailedLink(to: string, subject: string) {
  const query = encodeURIComponent(`to:"${to}" subject:"${subject}"`)
  let id: string | undefined
  await expect
    .poll(
      async () => {
        const reply = await fetch(`${mailbox}/api/v1/search?query=${query}`)
        id = (await reply.json()).messages[0]?.ID
        return id
      },
      {
        message: `No "${subject}" email for ${to}. Did you run pnpm db:up?`,
        // Auth emails run through Next.js `after()`: the response deliberately
        // finishes before SMTP work so account existence cannot be inferred
        // from response time. Allow that work to reach Mailpit while several
        // browser flows are exercising the test server in parallel.
        timeout: 15_000,
      },
    )
    .toBeDefined()
  const { Text } = await (await fetch(`${mailbox}/api/v1/message/${id}`)).json()
  return String(Text.match(/https?:\/\/\S+/)?.[0])
}

export async function fillSignUp(page: Page, name: string, email: string) {
  await page.goto('/signup')
  await field(page, 'Name').fill(name)
  await field(page, 'Email').fill(email)
  await fillNewPassword(page, PASSWORD, 'Password')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(
    page.getByRole('heading', { name: 'Check your email' }),
  ).toBeVisible()
}

/** A new account, confirmed and signed in on this page. */
export async function createAccount(page: Page, name: string) {
  const email = newEmail(name.toLowerCase())
  await fillSignUp(page, name, email)
  await page.goto(await emailedLink(email, 'Confirm your email address'))
  await expect(page).toHaveURL(/\/dashboard$/)
  await expect(page.getByText(`Welcome back, ${name}`)).toBeVisible()
  return email
}

export async function signIn(page: Page, email: string, password = PASSWORD) {
  await field(page, 'Email').fill(email)
  await field(page, 'Password').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
}
