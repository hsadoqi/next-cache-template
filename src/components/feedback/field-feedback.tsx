import { Ban, type LucideIcon } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Spinner } from '@/components/ui/spinner'
import { type Tone, toneForeground, toneIcon } from '@/lib/feedback/tones'

/**
 * Inline feedback attached to a single control / field / small region.
 *
 * `tone` carries the meaning here because validation intent lives with the
 * caller. Two non-tone states are modelled explicitly because they are not
 * really "tones":
 *  - `pending`   → validation in flight (shows a spinner)
 *  - `unavailable` → the thing can't be evaluated (muted, Ban icon)
 */
export type FieldFeedbackState = Tone | 'pending' | 'unavailable'

export interface FieldFeedbackProps extends Omit<
  React.HTMLAttributes<HTMLParagraphElement>,
  'children'
> {
  /** Validation state. Defaults to `error` — the most common inline case. */
  tone?: FieldFeedbackState
  /** The message. Prefer this for the simple case. */
  message?: React.ReactNode
  /** Alternatively, provide rich content. */
  children?: React.ReactNode
  /** Override the leading icon. Pass `null` to hide it. */
  icon?: LucideIcon | null
  /**
   * Announce the message via `aria-live="polite"`. Off by default because the
   * canonical pattern is to link this node to its input with
   * `aria-describedby` (the field's `aria-invalid` conveys the error state).
   * Turn this on when the message can appear/change while focus is elsewhere.
   */
  announce?: boolean
}

function resolveTone(state: FieldFeedbackState): Tone {
  if (state === 'pending' || state === 'unavailable') return 'neutral'
  return state
}

export function FieldFeedback({
  tone = 'error',
  message,
  children,
  icon,
  announce = false,
  className,
  ...props
}: FieldFeedbackProps) {
  const resolvedTone = resolveTone(tone)
  const DefaultIcon =
    tone === 'unavailable' ? Ban : (toneIcon[resolvedTone] ?? null)
  const Icon = icon === undefined ? DefaultIcon : icon

  const content = message ?? children
  // With no message, the element stays mounted but empty. A live region has to
  // exist before its text arrives, or screen readers may not announce it.
  const empty =
    tone !== 'pending' &&
    (content == null || content === false || content === '')

  return (
    <p
      data-slot="field-feedback"
      data-tone={tone}
      aria-live={announce ? 'polite' : undefined}
      className={cn(
        'flex items-start gap-1.5 text-xs leading-5',
        tone === 'unavailable'
          ? 'text-muted-foreground'
          : toneForeground[resolvedTone],
        className,
      )}
      {...props}
    >
      {empty ? null : (
        <>
          {tone === 'pending' ? (
            <Spinner aria-hidden className="mt-1" />
          ) : (
            Icon && <Icon aria-hidden className="mt-1 size-3.5 shrink-0" />
          )}
          <span>{content}</span>
        </>
      )}
    </p>
  )
}
