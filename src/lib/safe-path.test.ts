import { expect, it } from 'vitest'
import { safePath } from './safe-path'

it.each([
  ['/tasks?tab=1', '/tasks?tab=1'],
  [null, '/dashboard'],
  ['https://evil.com', '/dashboard'],
  ['//evil.com', '/dashboard'],
  ['/.//evil.com', '/dashboard'],
  ['/\\evil.com', '/dashboard'],
  ['javascript:alert(1)', '/dashboard'],
])('safePath(%j) is %j', (value, expected) => {
  expect(safePath(value)).toBe(expected)
})
