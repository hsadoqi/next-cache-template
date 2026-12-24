import { expect, it } from 'vitest'
import { linksFor } from './app-links'

it.each([
  ['signed out', null, ['/dashboard', '/tasks']],
  ['a member', { role: 'member' }, ['/dashboard', '/tasks']],
  ['an admin', { role: 'admin' }, ['/dashboard', '/tasks', '/admin']],
])('links for %s', (_who, user, hrefs) => {
  expect(linksFor(user).map((link) => link.href)).toEqual(hrefs)
})
