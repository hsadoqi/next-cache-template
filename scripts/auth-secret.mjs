// Creates BETTER_AUTH_SECRET in .env.local. Pass --force to replace a key,
// which signs everyone out. The key is never printed.
import { randomBytes } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const file = '.env.local'
const line = /^BETTER_AUTH_SECRET=(.*)$/m

const env = existsSync(file) ? readFileSync(file, 'utf8') : ''
const current = env.match(line)?.[1]?.trim()

if (current && !process.argv.includes('--force')) {
  console.log(`${file} already has a secret. To replace it, add --force.`)
  process.exit(0)
}

const entry = `BETTER_AUTH_SECRET=${randomBytes(32).toString('base64')}`
const separator = env && !env.endsWith('\n') ? '\n' : ''
const next = line.test(env)
  ? env.replace(line, entry)
  : `${env}${separator}${entry}\n`

writeFileSync(file, next, { mode: 0o600 })
console.log(`Saved a new secret to ${file}. Restart the dev server to use it.`)
