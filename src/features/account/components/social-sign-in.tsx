'use client'

import { PendingButton } from '@/components/feedback/pending-button'
import { FieldSeparator } from '@/components/ui/field'
import { authClient } from '@/lib/auth-client'
import { currentNext, safePath, withNext } from '@/lib/safe-path'
import type { Route } from 'next'
import { providerNames, type Provider } from '../providers'
import { FormResult } from './form-result'
import { ProviderIcon } from './provider-icon'
import { useProviderRedirect } from './use-provider-redirect'

/** One button per provider. Signs in, or creates the account the first time. */
export function SocialSignIn({ providers }: { providers: Provider[] }) {
  const { pending, error, start } = useProviderRedirect()
  if (providers.length === 0) return null

  function signIn(provider: Provider) {
    const next = currentNext()
    return start(provider, () =>
      authClient.signIn.social({
        provider,
        callbackURL: safePath(next),
        // Back to this page if it fails, still knowing where to go afterwards
        errorCallbackURL: withNext(window.location.pathname as Route, next),
      }),
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <FieldSeparator className="my-0">or</FieldSeparator>
      <div className="flex flex-col gap-2">
        {providers.map((provider) => (
          <PendingButton
            key={provider}
            variant="outline"
            className="h-10 text-sm"
            pending={pending === provider}
            disabled={pending !== null && pending !== provider}
            pendingLabel={`Opening ${providerNames[provider]}…`}
            pendingAnnouncement={`Opening ${providerNames[provider]}`}
            onClick={() => signIn(provider)}
          >
            <ProviderIcon provider={provider} />
            Continue with {providerNames[provider]}
          </PendingButton>
        ))}
      </div>
      <FormResult error={error} />
    </div>
  )
}
