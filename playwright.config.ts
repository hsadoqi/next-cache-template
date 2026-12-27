import { defineConfig, devices } from '@playwright/test'
import { baseURL, testEnv } from './e2e/env'

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './e2e/',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    baseURL,

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },

  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        storageState: 'playwright/.auth/user.json',
      },
      dependencies: ['setup'],
    },
  ],
  /* Prepare the test database, then build and serve the production app */
  webServer: {
    command: [
      'pnpm db:migrate',
      // react-server makes the 'server-only' import a no-op, as it is in Next
      'pnpm exec tsx --conditions=react-server scripts/seed.ts',
      'pnpm build',
      'NODE_OPTIONS="--import ./e2e/fake-providers.mjs" pnpm exec next start -p 3100',
    ].join(' && '),
    env: testEnv,
    url: baseURL,
    timeout: 180_000,
    // Always its own server: an old one could be running different code
    reuseExistingServer: false,
  },
})
