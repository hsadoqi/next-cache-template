import { test as base, expect, type Page } from '@playwright/test'
import { randomInt, randomUUID } from 'node:crypto'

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

export const accountMenu = (page: Page) =>
  page.getByRole('button', { name: /^Account menu for/ })

const mailbox = process.env.MAILBOX_URL ?? 'http://localhost:8026'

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
      { message: `No "${subject}" email for ${to}. Did you run pnpm db:up?` },
    )
    .toBeDefined()
  const { Text } = await (await fetch(`${mailbox}/api/v1/message/${id}`)).json()
  return String(Text.match(/https?:\/\/\S+/)?.[0])
}

export async function fillSignUp(page: Page, name: string, email: string) {
  await page.goto('/signup')
  await page.getByLabel('Name').fill(name)
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(PASSWORD)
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
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
}
