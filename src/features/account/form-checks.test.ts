import { expect, test } from 'vitest'
import {
  checkEmail,
  checkName,
  checkNewPassword,
  placeFailure,
} from './form-checks'

function form(values: Record<string, string>) {
  const data = new FormData()
  for (const [name, value] of Object.entries(values)) data.set(name, value)
  return data
}

test('catches slips in an email address', () => {
  expect(checkEmail(form({ email: 'ada@example.com' }))).toBeUndefined()
  for (const email of ['', 'ada', 'ada@example', 'ada @example.com']) {
    expect(checkEmail(form({ email }))).toBeDefined()
  }
})

test('asks for a name, and not too long a one', () => {
  expect(checkName(form({ name: 'Ada' }))).toBeUndefined()
  expect(checkName(form({ name: '   ' }))).toContain('Enter your name')
  expect(checkName(form({ name: 'a'.repeat(101) }))).toContain('at most 100')
})

test('puts a refusal of the name beside the name field', () => {
  expect(placeFailure({ code: 'NAME_TOO_LONG', message: 'Long.' })).toEqual({
    fields: { name: 'Long.' },
  })
})

test('checks a new password and its repeat', () => {
  const check = (newPassword: string, confirmPassword: string) =>
    checkNewPassword(form({ newPassword, confirmPassword }))
  expect(check('a sentence here', 'a sentence here')).toEqual({})
  expect(check('short', 'short').newPassword).toContain('at least 15')
  expect(check('a sentence here', '').confirmPassword).toContain('again')
  expect(check('a sentence here', 'b').confirmPassword).toContain('match')
})

test('puts a refusal beside the field it is about', () => {
  expect(placeFailure({ code: 'PASSWORD_COMMON', message: 'Common.' })).toEqual(
    { fields: { newPassword: 'Common.' } },
  )
  expect(placeFailure({ code: 'constructor', message: 'No.' })).toEqual({
    error: 'No.',
  })
  expect(placeFailure({ message: 'Offline.' })).toEqual({ error: 'Offline.' })
})
