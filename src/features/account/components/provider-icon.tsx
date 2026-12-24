import type { Provider } from '../providers'
import { GithubIcon, GoogleIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'

const icons = { google: GoogleIcon, github: GithubIcon }

export function ProviderIcon({ provider }: { provider: Provider }) {
  return (
    <HugeiconsIcon
      icon={icons[provider]}
      strokeWidth={2}
      aria-hidden
      data-icon="inline-start"
    />
  )
}
