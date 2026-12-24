import { expect, test } from 'vitest'
import { isCommonPassword } from './password-blocklist/is-common-password'
import { getMatch, getRequirements } from './password-feedback'
import { findPasswordShapeProblem } from './password-policy'

test('counts characters the way people do', () => {
  expect(findPasswordShapeProblem('a b'.repeat(4))).toBe('PASSWORD_TOO_SHORT')
  expect(findPasswordShapeProblem('🐎🔋'.repeat(7))).toBe('PASSWORD_TOO_SHORT')
  expect(findPasswordShapeProblem('a sentence here')).toBeNull()
  expect(findPasswordShapeProblem('ab'.repeat(64))).toBeNull()
  expect(findPasswordShapeProblem('ab'.repeat(64) + 'a')).toBe(
    'PASSWORD_TOO_LONG',
  )
  expect(findPasswordShapeProblem('a'.repeat(15))).toBe('PASSWORD_COMMON')
})

test('finds common passwords in any case and in look-alike characters', () => {
  expect(isCommonPassword('PassWordPassword')).toBe(true)
  expect(isCommonPassword('ｐasswordpassword')).toBe(true)
  expect(isCommonPassword('correct-horse-battery')).toBe(false)
})

const statuses = (password: string, common: boolean | null = null) =>
  getRequirements(password, common).map(({ status }) => status)

test('a rule only fails when typing more cannot fix it', () => {
  expect(statuses('')).toEqual(['pending', 'met', 'pending'])
  expect(statuses('aaa')).toEqual(['pending', 'met', 'failed'])
  expect(statuses('a sentence here')).toEqual(['met', 'met', 'checking'])
  expect(statuses('a sentence here', false)).toEqual(['met', 'met', 'met'])
  expect(statuses('passwordpassword', true)).toEqual(['met', 'met', 'failed'])
  expect(statuses('ab'.repeat(65))).toEqual(['met', 'failed', 'pending'])
  expect(getRequirements('abc', null)[0]?.label).toContain('3 of 15')
})

test('stays silent while the second password could still match', () => {
  expect(getMatch('horse', '')).toBe('empty')
  expect(getMatch('horse', 'hor')).toBe('typing')
  expect(getMatch('horse', 'hox')).toBe('mismatch')
  expect(getMatch('horse', 'horses')).toBe('mismatch')
  expect(getMatch('horse', 'horse')).toBe('match')
})
