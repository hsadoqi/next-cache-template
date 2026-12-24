'use client'

import { useEffect, useState } from 'react'
import { getAuthError } from '../auth-error'
import type { Provider } from '../providers'

type Request = Parameters<typeof getAuthError>[0]

/**
 * For calls that end by sending the browser to a provider. `pending` stays set
 * after they succeed, because the page is about to be left.
 */
export function useProviderRedirect() {
  const [pending, setPending] = useState<Provider | null>(null)
  const [error, setError] = useState<string>()

  // With the Back button the browser may restore this page as it was left
  useEffect(() => {
    const reset = (event: PageTransitionEvent) => {
      if (event.persisted) setPending(null)
    }
    window.addEventListener('pageshow', reset)
    return () => window.removeEventListener('pageshow', reset)
  }, [])

  async function start(provider: Provider, request: () => Request) {
    setPending(provider)
    setError(undefined)
    const failure = await getAuthError(request())
    if (failure) {
      setPending(null)
      setError(failure.message)
    }
  }

  return { pending, error, start }
}
