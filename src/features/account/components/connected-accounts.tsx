'use client'

import { PendingButton } from '@/components/feedback/pending-button'
import { feedbackToast } from '@/components/feedback/toast'
import { authClient } from '@/lib/auth-client'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { getAuthError } from '../auth-error'
import { providerNames, type Provider } from '../providers'
import { FormResult } from './form-result'
import { ProviderIcon } from './provider-icon'
import { useProviderRedirect } from './use-provider-redirect'

export type ConnectedAccount = {
  provider: Provider
  /** The id of the row in the account table, when connected. */
  id?: string
}

export function ConnectedAccounts({
  accounts,
  canDisconnect,
}: {
  accounts: ConnectedAccount[]
  /** False when it's the only way left to sign in. */
  canDisconnect: boolean
}) {
  return (
    <ul className="flex flex-col gap-4">
      {accounts.map((account) => (
        <ConnectedAccountRow
          key={account.provider}
          canDisconnect={canDisconnect}
          {...account}
        />
      ))}
    </ul>
  )
}

function ConnectedAccountRow({
  provider,
  id,
  canDisconnect,
}: ConnectedAccount & { canDisconnect: boolean }) {
  const router = useRouter()
  const name = providerNames[provider]
  const connect = useProviderRedirect()
  const [disconnecting, startDisconnect] = useTransition()
  const [error, setError] = useState<string>()

  // Pending until the refreshed list is on screen, not only until the reply
  const disconnect = (accountId: string) =>
    startDisconnect(async () => {
      const failure = await getAuthError(
        authClient.unlinkAccount({ accountId }),
      )
      setError(failure?.message)
      if (failure) return
      router.refresh()
      feedbackToast.success(`${name} disconnected`)
    })

  return (
    <li className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-sm font-medium">
            <ProviderIcon provider={provider} />
            {name}
          </p>
          <p className="text-muted-foreground">
            {!id
              ? 'Not connected'
              : canDisconnect
                ? 'Connected'
                : 'Connected. Set a password before you disconnect it.'}
          </p>
        </div>
        {id ? (
          <PendingButton
            variant="outline"
            aria-label={`Disconnect ${name}`}
            disabled={!canDisconnect}
            pending={disconnecting}
            pendingLabel="Disconnecting…"
            pendingAnnouncement={`Disconnecting ${name}`}
            onClick={() => disconnect(id)}
          >
            Disconnect
          </PendingButton>
        ) : (
          <PendingButton
            variant="outline"
            aria-label={`Connect ${name}`}
            pending={connect.pending !== null}
            pendingLabel="Opening…"
            pendingAnnouncement={`Opening ${name}`}
            onClick={() =>
              connect.start(provider, () =>
                authClient.linkSocial({
                  provider,
                  callbackURL: '/account?notice=connected',
                  errorCallbackURL: '/account',
                }),
              )
            }
          >
            Connect
          </PendingButton>
        )}
      </div>
      <FormResult error={error ?? connect.error} />
    </li>
  )
}
