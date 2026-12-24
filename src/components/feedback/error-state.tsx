'use client'

import * as React from 'react'
import { AlertCircle, type LucideIcon } from 'lucide-react'

import { cn } from '@/lib/utils'
import { type LiveMode, liveRegionProps } from '@/lib/feedback/live'
import { sanitizeText } from '@/lib/feedback/text'
import { toneForeground, toneSurface } from '@/lib/feedback/tones'
import { Alert, AlertActions, AlertDescription, AlertTitle } from './alert'
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateMedia,
  EmptyStateTitle,
} from './empty-state'

/**
 * Failure UI across scopes. `inline` is an error-toned Alert; `section` and
 * `page` use the EmptyState centered layout. This component owns recovery
 * affordances and never renders raw stack traces.
 *
 * `details` is an optional, human-safe string surfaced behind a disclosure.
 * Redacting real error objects into that string is the caller's
 * responsibility; only control characters and excess length are removed here.
 *
 * This is a Client Component, so a Server Component can't pass `icon` (a
 * function). It can pass everything else.
 */
export interface ErrorStateProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'title'
> {
  scope?: 'inline' | 'section' | 'page'
  title?: React.ReactNode
  /** Element for `title`. Defaults to `h1` for `page`, otherwise `p`. */
  titleAs?: 'p' | 'h1' | 'h2' | 'h3'
  description?: React.ReactNode
  icon?: LucideIcon | null
  /** Recovery controls (Retry / Reload / Go back / Dismiss …). */
  actions?: React.ReactNode
  /** Optional safe details string shown behind a "View details" disclosure. */
  details?: string
  detailsLabel?: string
  /**
   * Announce on mount. Default `off` — a section/page error rendered during
   * initial load should not blast the whole message at the user. Set
   * `assertive` for a *recoverable operation* failure inserted after an action.
   */
  live?: LiveMode
  /** Move focus to the error container on mount (useful for recoverable ops). */
  focusOnMount?: boolean
}

function Details({ details, label }: { details: string; label: string }) {
  return (
    <details className="mt-2 w-full max-w-md text-left">
      <summary className="text-muted-foreground hover:text-foreground cursor-pointer text-xs">
        {label}
      </summary>
      <pre className="bg-muted/40 text-muted-foreground mt-1.5 max-h-40 overflow-auto rounded-md border p-2 text-xs whitespace-pre-wrap">
        {sanitizeText(details, 2000)}
      </pre>
    </details>
  )
}

export function ErrorState({
  scope = 'section',
  title = 'Something went wrong',
  titleAs = scope === 'page' ? 'h1' : 'p',
  description,
  icon,
  actions,
  details,
  detailsLabel = 'View details',
  live = 'off',
  focusOnMount = false,
  className,
  ...props
}: ErrorStateProps) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const Icon = icon === undefined ? AlertCircle : icon

  React.useEffect(() => {
    if (focusOnMount) containerRef.current?.focus()
  }, [focusOnMount])

  const containerProps = {
    ref: containerRef,
    'data-slot': 'error-state',
    'data-scope': scope,
    tabIndex: focusOnMount ? -1 : undefined,
    ...liveRegionProps(live),
    ...props,
  }

  if (scope === 'inline') {
    return (
      <Alert
        tone="error"
        density="compact"
        icon={Icon}
        // Alert's own live region stays off; `containerProps` carries `live`.
        {...containerProps}
        className={cn('text-left outline-none', className)}
      >
        <AlertTitle as={titleAs}>{title}</AlertTitle>
        {description && <AlertDescription>{description}</AlertDescription>}
        {details && <Details details={details} label={detailsLabel} />}
        {actions && <AlertActions>{actions}</AlertActions>}
      </Alert>
    )
  }

  return (
    <div {...containerProps} className="w-full outline-none">
      <EmptyState
        variant={scope === 'page' ? 'page' : 'default'}
        className={className}
      >
        {Icon && (
          <EmptyStateMedia
            className={cn(toneSurface.error, toneForeground.error)}
          >
            <Icon aria-hidden />
          </EmptyStateMedia>
        )}
        <EmptyStateTitle as={titleAs}>{title}</EmptyStateTitle>
        {description && (
          <EmptyStateDescription>{description}</EmptyStateDescription>
        )}
        {details && <Details details={details} label={detailsLabel} />}
        {actions && <EmptyStateActions>{actions}</EmptyStateActions>}
      </EmptyState>
    </div>
  )
}
