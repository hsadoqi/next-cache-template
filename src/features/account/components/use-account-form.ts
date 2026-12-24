'use client'

import { useEffect, useRef, useState } from 'react'
import type { FieldErrors } from '../form-checks'

type Outcome = {
  /** Beside the fields, by field name. */
  fields?: FieldErrors
  /** About the form as a whole. */
  error?: string
  success?: string
  /** The browser is loading the next page: stay busy until it is there. */
  leaving?: boolean
}

/**
 * Checks and sends a form. Unlike React's `action`, a failed attempt keeps what
 * was typed. An error disappears once its field is edited.
 */
export function useAccountForm({
  validate,
  submit,
}: {
  validate: (data: FormData) => FieldErrors
  submit: (data: FormData) => Promise<Outcome>
}) {
  const formRef = useRef<HTMLFormElement>(null)
  // Not only state: a second click can come before React renders again
  const busy = useRef(false)
  const [pending, setPending] = useState(false)
  const [outcome, setOutcome] = useState<Outcome>({})
  const [edited, setEdited] = useState<string[]>([])
  const [successes, setSuccesses] = useState(0)

  // Only after a submit: `outcome` doesn't change while someone types
  useEffect(() => {
    if (!outcome.fields) return
    formRef.current
      ?.querySelector<HTMLElement>('[aria-invalid="true"]')
      ?.focus()
  }, [outcome])

  // The Back button can bring the page back exactly as it was left: still busy
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return
      busy.current = false
      setPending(false)
    }
    window.addEventListener('pageshow', onPageShow)
    return () => window.removeEventListener('pageshow', onPageShow)
  }, [])

  async function onSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy.current) return
    const data = new FormData(event.currentTarget)
    setEdited([])

    const fields = validate(data)
    if (Object.values(fields).some(Boolean)) return setOutcome({ fields })

    busy.current = true
    setPending(true)
    // Emptied first, so the same message is read out again the second time
    setOutcome({})
    const result = await submit(data)
    setOutcome(result)
    if (result.success) setSuccesses((count) => count + 1)
    if (result.leaving) return
    busy.current = false
    setPending(false)
  }

  function onInput(event: React.InputEvent<HTMLFormElement>) {
    const { name } = event.target as HTMLInputElement
    if (name) {
      setEdited((names) => (names.includes(name) ? names : [...names, name]))
    }
  }

  return {
    formProps: {
      ref: formRef,
      // Never puts a password in the address, even without JavaScript
      method: 'post',
      // Our own messages, beside the fields, instead of the browser's bubbles
      noValidate: true,
      onSubmit,
      onInput,
    },
    pending,
    error: outcome.error,
    success: outcome.success,
    /** Use as a key to empty fields after each success. */
    successes,
    errorOf: (name: string) =>
      edited.includes(name) ? undefined : outcome.fields?.[name],
  }
}
