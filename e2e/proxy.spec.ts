import { expect, test } from './test'

// Plain requests that don't follow redirects, so this sees proxy.ts itself and
// not the page's own check
test.use({ storageState: { cookies: [], origins: [] } })

for (const [path, next] of [
  ['/dashboard', '%2Fdashboard'],
  ['/dashboard?a=1&b=2', '%2Fdashboard%3Fa%3D1%26b%3D2'],
  ['/account', '%2Faccount'],
  ['/admin', '%2Fadmin'],
] as const) {
  test(`without a session cookie, ${path} goes to signin`, async ({
    request,
  }) => {
    const response = await request.get(path, {
      maxRedirects: 0,
      headers: { cookie: 'theme=dark' },
    })
    expect(response.status()).toBe(307)
    expect(response.headers().location).toContain(`/signin?next=${next}`)
  })
}

test('public pages are never redirected', async ({ request }) => {
  for (const path of [
    '/',
    '/signin',
    '/signup',
    '/verify-email',
    '/forgot-password',
    '/reset-password',
    '/api/auth/get-session',
  ]) {
    const response = await request.get(path, { maxRedirects: 0 })
    expect(response.status(), path).toBe(200)
  }
})

// Better Auth adds __Secure- to the name when the site runs on https
for (const name of [
  'better-auth.session_token',
  '__Secure-better-auth.session_token',
]) {
  test(`a fake ${name} passes the proxy but shows nothing`, async ({
    request,
  }) => {
    const response = await request.get('/dashboard', {
      maxRedirects: 0,
      headers: { cookie: `${name}=made-up` },
    })
    expect(response.headers().location ?? '').not.toContain('next=')
    expect(await response.text()).not.toContain('Welcome back')
  })
}
