import { type LucideIcon } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'
import { type LiveMode, liveRegionProps } from '@/lib/feedback/live'
import {
  type Tone,
  toneForeground,
  toneIcon,
  toneSurface,
} from '@/lib/feedback/tones'
import { DismissButton } from './dismiss-button'

/**
 * Region-spanning contextual feedback (page / panel / modal / app shell).
 * Quieter and flatter than an Alert: no rounded card, a thin tinted band that
 * reads as chrome rather than content.
 */
const bannerVariants = cva(
  'flex w-full flex-wrap items-center gap-x-3 gap-y-2 border-b px-4 py-2.5 text-sm',
  {
    variants: {
      tone: toneSurface,
    },
    defaultVariants: { tone: 'neutral' },
  },
)

export interface BannerProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof bannerVariants> {
  icon?: LucideIcon | null
  /** Action controls (e.g. buttons). Rendered at the inline end. */
  actions?: React.ReactNode
  onDismiss?: () => void
  dismissLabel?: string
  live?: LiveMode
}

function Banner({
  tone = 'neutral',
  icon,
  actions,
  onDismiss,
  dismissLabel,
  live = 'off',
  className,
  children,
  ...props
}: BannerProps) {
  const resolvedTone = (tone ?? 'neutral') as Tone
  const DefaultIcon = toneIcon[resolvedTone]
  const Icon = icon === undefined ? DefaultIcon : icon

  return (
    <div
      data-slot="banner"
      data-tone={resolvedTone}
      {...liveRegionProps(live)}
      className={cn(bannerVariants({ tone }), className)}
      {...props}
    >
      {Icon && (
        <Icon
          aria-hidden
          className={cn('size-4 shrink-0', toneForeground[resolvedTone])}
        />
      )}
      <div className="min-w-0 flex-1 leading-5">{children}</div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
      {onDismiss && (
        <DismissButton
          label={dismissLabel}
          onClick={onDismiss}
          className="-mr-1.5"
        />
      )}
    </div>
  )
}

export { Banner, bannerVariants }
