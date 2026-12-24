import { expect, it } from 'vitest'
import { linksFor } from './app-links'

it.each([
  ['signed out', null, ['/dashboard', '/account']],
  ['a member', { role: 'member' }, ['/dashboard', '/account']],
  ['an admin', { role: 'admin' }, ['/dashboard', '/account', '/admin']],
])('links for %s', (_who, user, hrefs) => {
  expect(linksFor(user).map((link) => link.href)).toEqual(hrefs)
})
