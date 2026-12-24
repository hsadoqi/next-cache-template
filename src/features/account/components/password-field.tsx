'use client'

import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { AccountField, type AccountFieldProps } from './account-field'

/** A password input that can show what was typed. */
export function PasswordField({
  label,
  ...props
}: Omit<AccountFieldProps, 'type' | 'trailing'>) {
  const [visible, setVisible] = useState(false)
  return (
    <AccountField
      {...props}
      label={label}
      type={visible ? 'text' : 'password'}
      autoCapitalize="none"
      spellCheck={false}
      trailing={
        <Button
          type="button"
          variant="outline"
          aria-pressed={visible}
          onClick={() => setVisible(!visible)}
          className="h-10 w-16 text-sm"
        >
          {visible ? 'Hide' : 'Show'}
          <span className="sr-only"> {label.toLowerCase()}</span>
        </Button>
      }
    />
  )
}
