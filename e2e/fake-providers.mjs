// Loaded into the test server only (see playwright.config.ts). Answers in place of
// Google's and GitHub's servers. The "code" is the person, as base64url JSON.
const realFetch = globalThis.fetch
const people = new Map()

const base64url = (value) =>
  Buffer.from(JSON.stringify(value)).toString('base64url')

globalThis.fetch = async (input, init) => {
  const request = new Request(input, init)
  const { host, pathname } = new URL(request.url)

  if (host === 'oauth2.googleapis.com' || host === 'github.com') {
    const code = new URLSearchParams(await request.text()).get('code')
    const person = JSON.parse(Buffer.from(code, 'base64url').toString())
    if (person.badCode) {
      return Response.json({ error: 'bad_verification_code' }, { status: 400 })
    }
    people.set(code, person)
    const claims = {
      sub: String(person.id),
      name: person.name,
      email: person.email,
      email_verified: person.verified,
    }
    return Response.json({
      access_token: code,
      token_type: 'bearer',
      id_token: `${base64url({ alg: 'none' })}.${base64url(claims)}.x`,
    })
  }

  if (host === 'api.github.com') {
    const token = request.headers.get('authorization').replace(/^\w+ /, '')
    const { id, name, email, verified } = people.get(token)
    return pathname === '/user/emails'
      ? Response.json([{ email, primary: true, verified }])
      : Response.json({ id, login: name, name, email })
  }

  return realFetch(input, init)
}
