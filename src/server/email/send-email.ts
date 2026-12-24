import { env } from '@/env'
import { after } from 'next/server'
import { createTransport } from 'nodemailer'

// No 'server-only' here: scripts/seed.ts imports auth.ts outside Next.

export type EmailMessage = {
  to: string
  subject: string
  text: string
  html: string
}

const transport = createTransport({
  url: env.SMTP_URL,
  // A mail server that stops answering must not hold the work open
  connectionTimeout: 5_000,
  greetingTimeout: 5_000,
  socketTimeout: 10_000,
})

/**
 * Sends once the response is out. Waiting would make the page as slow as the
 * mail server, and the extra time would reveal which emails have an account.
 *
 * A failure is only logged, so every screen that sends an email also offers to
 * send it again.
 */
export function sendEmail(message: EmailMessage) {
  after(async () => {
    try {
      await transport.sendMail({ from: env.EMAIL_FROM, ...message })
    } catch (error) {
      // Not the whole error: it can hold the address and the server's reply
      const code = error instanceof Error && 'code' in error ? error.code : ''
      console.error(`Could not send "${message.subject}"`, code)
    }
  })
}
