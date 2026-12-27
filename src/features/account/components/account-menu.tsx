'use client'

import { feedbackToast } from '@/components/feedback/toast'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { authClient } from '@/lib/auth-client'
import { useHydrated } from '@/hooks/use-hydrated'
import { ArrowDown01Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import Link from 'next/link'
import { useState } from 'react'
import type { linksFor } from '../app-links'
import { getAuthError } from '../auth-error'

export function AccountMenu({
  name,
  links,
}: {
  name: string
  links: ReturnType<typeof linksFor>
}) {
  const hydrated = useHydrated()
  const [pending, setPending] = useState(false)

  async function signOut() {
    setPending(true)
    const error = await getAuthError(authClient.signOut())
    if (error) {
      setPending(false)
      feedbackToast.error('Couldn’t sign out', { description: error.message })
      return
    }
    // Full load: Next keeps recent pages in the browser, and those still show
    // this user's data
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign('/signin')
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" disabled={!hydrated} />}
        aria-label={`Account menu for ${name}`}
      >
        <span className="max-w-40 truncate">{name}</span>
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          strokeWidth={2}
          aria-hidden
          data-icon="inline-end"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {links.map(({ href, label }) => (
          <DropdownMenuItem key={href} render={<Link href={href} />}>
            {label}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          closeOnClick={false}
          disabled={pending}
          onClick={signOut}
        >
          {pending ? 'Signing out…' : 'Sign out'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
