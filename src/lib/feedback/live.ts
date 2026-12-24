/** How assertively a surface is announced to assistive technology. */
export type LiveMode = 'off' | 'polite' | 'assertive'

/**
 * The one mapping from a `LiveMode` to ARIA attributes. Spread the result onto
 * the element that should be announced.
 */
export function liveRegionProps(live: LiveMode) {
  if (live === 'off') return {}
  return {
    role: live === 'assertive' ? 'alert' : 'status',
    'aria-live': live,
  } as const
}
