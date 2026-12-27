// @vitest-environment node
import { ESLint } from 'eslint'
import { describe, expect, test } from 'vitest'

// Lints snippets with the repo's real eslint.config.mjs, as if they were files
// at these paths. The files don't need to exist.
const eslint = new ESLint()

async function fenceErrors(filePath: string, code: string) {
  const [result] = await eslint.lintText(code, { filePath })
  return (result?.messages ?? [])
    .filter((m) => m.ruleId === 'local/no-server-in-client')
    .map((m) => m.message)
}

const clientFile = 'src/features/account/components/example.tsx'

describe("'use client' files", () => {
  test.each([
    ["import { getCurrentUser } from '@/server/auth/sessions'"],
    ["import { env } from '@/env'"],
    ["import { db } from '../../../server/db/client'"],
    ["export { auth } from '@/server/auth/auth'"],
    ["const load = () => import('@/server/auth/auth')"],
  ])('fail on %s', async (line) => {
    const errors = await fenceErrors(clientFile, `'use client'\n${line}\n`)
    expect(errors).toHaveLength(1)
    expect(errors[0]).toMatch(/is server code/)
  })

  test('fail in app/ as well as features/', async () => {
    const errors = await fenceErrors(
      'src/app/(site)/example.tsx',
      `'use client'\nimport { auth } from '@/server/auth/auth'\n`,
    )
    expect(errors).toHaveLength(1)
  })

  test('may import types from server code, since types are erased', async () => {
    const errors = await fenceErrors(
      clientFile,
      `'use client'\nimport type { CurrentUser } from '@/server/auth/sessions'\nimport { type CurrentUser as U } from '@/server/auth/sessions'\n`,
    )
    expect(errors).toEqual([])
  })

  test('may import shared client-safe code', async () => {
    const errors = await fenceErrors(
      clientFile,
      `'use client'\nimport { cn } from '@/lib/utils'\nimport { safePath } from '@/lib/safe-path'\n`,
    )
    expect(errors).toEqual([])
  })
})

describe('Server Components', () => {
  test('may import server code', async () => {
    const errors = await fenceErrors(
      clientFile,
      `import { getCurrentUser } from '@/server/auth/sessions'\n`,
    )
    expect(errors).toEqual([])
  })

  test("only a 'use client' at the top of the file counts", async () => {
    const errors = await fenceErrors(
      clientFile,
      `import { getCurrentUser } from '@/server/auth/sessions'\nconst note = 'use client'\n`,
    )
    expect(errors).toEqual([])
  })
})
