import type { EmailMessage } from './send-email'

// Never put the user's name in these. Anyone can sign up with someone else's
// address, and the name would let them write part of the email that person gets.

export function verifyEmailMessage(to: string, url: string) {
  return buildMessage(to, {
    subject: 'Confirm your email address',
    body: 'Open this link to confirm that this address is yours. It works for one hour.',
    link: { label: 'Confirm email address', url },
    footnote: 'If you didn’t ask for this, you can ignore this email.',
  })
}

export function resetPasswordMessage(to: string, url: string) {
  return buildMessage(to, {
    subject: 'Choose a new password',
    body: 'Open this link to choose a new password. It works once, for one hour.',
    link: { label: 'Choose a new password', url },
    footnote:
      'If you didn’t ask for this, ignore this email. Your password stays the same.',
  })
}

/** For an account that was started, but whose address was never confirmed. */
export function finishSignUpMessage(to: string, url: string) {
  return buildMessage(to, {
    subject: 'Finish creating your account',
    body: 'Open this link to confirm that this address is yours and choose your password. It works once, for one hour.',
    link: { label: 'Choose your password', url },
    footnote: 'If you didn’t ask for this, you can ignore this email.',
  })
}

/** Also sent for a first password, so it doesn't say "changed". */
export function passwordChangedMessage(to: string, url: string) {
  return buildMessage(to, {
    subject: 'Your account has a new password',
    body: 'The password of your account was just set. If that was you, there is nothing to do.',
    link: { label: 'It wasn’t me: choose a new password', url },
    footnote: 'Choosing a new password also signs out every device.',
  })
}

/** Sign-up answers the same for a used email, so only its owner learns this. */
export function accountExistsMessage(to: string, url: string) {
  return buildMessage(to, {
    subject: 'You already have an account',
    body: 'Someone tried to create an account with this address, but it already has one. If it was you, sign in instead. You can choose a new password there too.',
    link: { label: 'Sign in', url },
    footnote: 'If it wasn’t you, you can ignore this email.',
  })
}

/** Goes to the current address, so a stolen session can't move the account. */
export function approveEmailChangeMessage(
  to: string,
  newEmail: string,
  url: string,
) {
  return buildMessage(to, {
    subject: 'Approve your new email address',
    body: `Someone asked to change your account’s email to ${newEmail}. If it was you, open this link within one hour. We’ll then send a second link to the new address.`,
    link: { label: 'Approve the change', url },
    footnote:
      'If it wasn’t you, don’t open the link. Sign in and change your password.',
  })
}

type Content = {
  subject: string
  body: string
  link: { label: string; url: string }
  footnote: string
}

function buildMessage(to: string, content: Content): EmailMessage {
  const { subject, body, link, footnote } = content
  const url = escapeHtml(link.url)
  return {
    to,
    subject,
    text: [body, `${link.label}:\n${link.url}`, footnote].join('\n\n'),
    html: `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>${escapeHtml(subject)}</title></head>
<body style="font-family: sans-serif; line-height: 1.5; color: #1a1a1a; background: #ffffff;">
<h1 style="font-size: 20px;">${escapeHtml(subject)}</h1>
<p>${escapeHtml(body)}</p>
<p><a href="${url}" style="color: #0b4fb3;">${escapeHtml(link.label)}</a></p>
<p>If the link doesn’t open, copy this address into your browser:<br>${url}</p>
<p>${escapeHtml(footnote)}</p>
</body>
</html>`,
  }
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}
