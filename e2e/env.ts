// The browser tests run their own server, with these settings and the db-test
// database from compose.yaml. They never touch .env.local or your dev data.
export const baseURL = 'http://localhost:3100'
export const mailbox = 'http://localhost:8026'

export const testEnv = {
  DATABASE_URL: 'postgres://app:app@localhost:5443/app_test',
  BETTER_AUTH_SECRET: 'only-for-browser-tests-never-deploy-this',
  BETTER_AUTH_URL: baseURL,
  SMTP_URL: 'smtp://localhost:1026',
  EMAIL_FROM: 'Tests <tests@example.com>',
  // Any value will do: fake-providers.mjs answers instead of the real ones
  GOOGLE_CLIENT_ID: 'fake',
  GOOGLE_CLIENT_SECRET: 'fake',
  GITHUB_CLIENT_ID: 'fake',
  GITHUB_CLIENT_SECRET: 'fake',
  TRUSTED_PROXIES: '192.0.2.1',
}
