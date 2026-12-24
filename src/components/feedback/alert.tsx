import { type LucideIcon } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'
import { type LiveMode, liveRegionProps } from '@/lib/feedback/live'
import { DismissButton } from './dismiss-button'
import {
  type Tone,
  toneForeground,
  toneIcon,
  toneSurface,
} from '@/lib/feedback/tones'

const alertVariants = cva('relative flex gap-2.5 rounded-lg border text-sm', {
  variants: {
    tone: toneSurface,
    density: {
      default: 'px-3.5 py-3',
      compact: 'px-3 py-2',
    },
  },
  defaultVariants: { tone: 'neutral', density: 'default' },
})

export interface AlertProps
  extends
    Omit<React.ComponentProps<'div'>, 'title'>,
    VariantProps<typeof alertVariants> {
  /** Override the tone's default icon, or pass `null` to hide it. */
  icon?: LucideIcon | null
  /** Renders a dismiss button. Dismissal state is owned by the parent. */
  onDismiss?: () => void
  dismissLabel?: string
  /**
   * Live-region behaviour. Default `off`: a statically-rendered notice should
   * not announce. Use `polite` / `assertive` only when the Alert is inserted
   * dynamically in response to something the user just did.
   */
  live?: LiveMode
}

function Alert({
  tone = 'neutral',
  density,
  icon,
  onDismiss,
  dismissLabel,
  live = 'off',
  className,
  children,
  ...props
}: AlertProps) {
  const resolvedTone = (tone ?? 'neutral') as Tone
  const DefaultIcon = toneIcon[resolvedTone]
  const Icon = icon === undefined ? DefaultIcon : icon

  return (
    <div
      data-slot="alert"
      data-tone={resolvedTone}
      {...liveRegionProps(live)}
      className={cn(alertVariants({ tone, density }), className)}
      {...props}
    >
      {Icon && (
        <Icon
          aria-hidden
          className={cn('mt-0.5 size-4 shrink-0', toneForeground[resolvedTone])}
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">{children}</div>
      {onDismiss && (
        <DismissButton
          label={dismissLabel}
          onClick={onDismiss}
          className="-mt-0.5 -mr-1.5"
        />
      )}
    </div>
  )
}

function AlertTitle({
  as: Element = 'p',
  className,
  ...props
}: React.HTMLAttributes<HTMLElement> & {
  /** Use a heading when the title names a section of the page. */
  as?: 'p' | 'h1' | 'h2' | 'h3'
}) {
  return (
    <Element
      data-slot="alert-title"
      className={cn('text-foreground text-sm leading-5 font-medium', className)}
      {...props}
    />
  )
}

function AlertDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      data-slot="alert-description"
      className={cn('text-muted-foreground text-xs leading-5', className)}
      {...props}
    />
  )
}

function AlertActions({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="alert-actions"
      className={cn('mt-1.5 flex flex-wrap items-center gap-2', className)}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription, AlertActions, alertVariants }
