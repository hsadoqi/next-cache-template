This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Auth secret

better-auth signs sessions with `BETTER_AUTH_SECRET`, which lives in `.env.local`.

```bash
pnpm auth:secret          # create one if it's missing
pnpm auth:secret --force  # replace it (signs everyone out)
```

To make one in the browser instead, open the DevTools console (Cmd+Option+J in
Chrome on a Mac) and run this. It copies a new key to your clipboard:

```js
copy(btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))))
```

Never use the secret in client code or give it a `NEXT_PUBLIC_` name: that
publishes it to every visitor. Use a different one in production.

## Accounts

People can sign up, confirm their email, sign in, reset a forgotten password,
and change their name, email and password at `/account`. Changing the email or
password asks credential users for their current password; provider-only users
confirm an email change through their current inbox instead.

New passwords need 15 to 128 characters and can't be on a list of common ones.
The forms show this while typing and the server enforces it; the rules are in
`src/features/account/password-policy.ts`. Existing passwords keep working.

The first time, create your settings file:

```bash
cp .env.example .env.local
pnpm auth:secret
```

Then start the services and add a user:

```bash
pnpm db:up       # database and a local mailbox
pnpm db:migrate
pnpm db:seed     # dev@example.com / dev-password-123
```

Files under `src/server` and `src/env.ts` import `server-only`, so a Client
Component that reaches them fails the build. A script that loads them outside
Next needs the same condition Next uses, as `pnpm db:seed` does:

```bash
pnpm exec tsx --conditions=react-server --env-file=.env.local scripts/your-script.ts
```

Nothing is really emailed in development. Read every message at
[localhost:8026](http://localhost:8026). In production, set `SMTP_URL` and
`EMAIL_FROM` to your email provider's.

### Google and GitHub

A provider's button appears once both of its values are set in `.env.local`
(see `.env.example`). Create the app with the provider and register this
callback address, with your own domain in production:

- [Google](https://console.cloud.google.com/apis/credentials):
  `http://localhost:3000/api/auth/callback/google`
- [GitHub](https://github.com/settings/developers):
  `http://localhost:3000/api/auth/callback/github`

The sign-in page is prebuilt, so build again after you change these.

### Behind your own proxy

Sign-in allows a few attempts per visitor address, in production only. If you run
your own proxy or load balancer, set `TRUSTED_PROXIES` to its addresses. Without
it, visitors can fake theirs, or all share one limit. Don't let anyone reach the
app without going through the proxy.

## Browser tests

```bash
pnpm db:up
pnpm test:e2e
```

These build the app and run it on port 3100 with the test database, so your dev
server and data are left alone. Stand-ins answer for Google and GitHub. The build
in `.next` is then a test build: run `pnpm build` again before `pnpm start`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
