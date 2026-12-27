import { expect, test } from 'vitest'
import { findNameProblem, NAME_MAX } from './name-policy'

test('allows a name up to the limit, counting characters as people see them', () => {
  expect(findNameProblem('a'.repeat(NAME_MAX))).toBeNull()
  // An emoji is two in JavaScript's count, one here
  expect(findNameProblem('🐎'.repeat(NAME_MAX))).toBeNull()
  expect(findNameProblem('a'.repeat(NAME_MAX + 1))).toBe('NAME_TOO_LONG')
})
