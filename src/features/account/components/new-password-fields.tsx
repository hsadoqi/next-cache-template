'use client'

import { useEffect, useState } from 'react'
import {
  getMatch,
  getRequirements,
  needsCommonCheck,
} from '../password-feedback'
import { PasswordField } from './password-field'
import { PasswordMatch, PasswordRequirements } from './password-status'

/** A new password, typed twice, with the rules ticked off while typing. */
export function NewPasswordFields({
  label = 'New password',
  errorOf,
}: {
  label?: string
  errorOf: (name: string) => string | undefined
}) {
  // Copies for the feedback only: the inputs keep their own value, so anything
  // typed before React has loaded isn't lost
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const common = useCommonCheck(password)
  const confirmError = errorOf('confirmPassword')

  return (
    <>
      <PasswordField
        name="newPassword"
        label={label}
        description="A short sentence works well. Spaces are allowed, and a password manager works."
        autoComplete="new-password"
        onChange={(event) => setPassword(event.target.value)}
        feedback={
          <PasswordRequirements
            requirements={getRequirements(password, common)}
          />
        }
        error={errorOf('newPassword')}
      />
      <PasswordField
        name="confirmPassword"
        label={`Confirm ${label.toLowerCase()}`}
        autoComplete="new-password"
        onChange={(event) => setConfirmation(event.target.value)}
        feedback={
          // The error already says it
          <PasswordMatch
            status={confirmError ? 'empty' : getMatch(password, confirmation)}
          />
        }
        error={confirmError}
      />
    </>
  )
}

/** Whether the password is on the list of common ones; null while unknown. */
function useCommonCheck(password: string) {
  const [checked, setChecked] = useState({ password: '', common: false })
  const needed = needsCommonCheck(password)

  useEffect(() => {
    if (!needed) return
    let current = true
    // After a pause in typing
    const timer = setTimeout(async () => {
      const common =
        await import('../password-blocklist/is-common-password').then(
          ({ isCommonPassword }) => isCommonPassword(password),
          // The list didn't load. The server checks again anyway.
          () => false,
        )
      if (current) setChecked({ password, common })
    }, 300)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [password, needed])

  return checked.password === password ? checked.common : null
}
