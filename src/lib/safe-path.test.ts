import { expect, it } from 'vitest'
import { safePath, withNext } from './safe-path'

it.each([
  ['/admin?tab=1', '/admin?tab=1'],
  [null, '/dashboard'],
  ['', '/dashboard'],
  [['/a', '/b'], '/dashboard'],
  ['https://evil.com', '/dashboard'],
  ['//evil.com', '/dashboard'],
  ['/.//evil.com', '/dashboard'],
  ['/\\evil.com', '/dashboard'],
  ['javascript:alert(1)', '/dashboard'],
])('safePath(%j) is %j', (value, expected) => {
  expect(safePath(value)).toBe(expected)
})

it.each([
  ['/signin', '/account?tab=1', '/signin?next=%2Faccount%3Ftab%3D1'],
  ['/signin?reset=done', '/account', '/signin?reset=done&next=%2Faccount'],
  ['/signin', '/dashboard', '/signin'],
  ['/signin', null, '/signin'],
  ['/signin', 'https://evil.com', '/signin'],
] as const)('withNext(%j, %j) is %j', (path, next, expected) => {
  expect(withNext(path, next)).toBe(expected)
})
