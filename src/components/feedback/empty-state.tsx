import { type LucideIcon } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

/**
 * Empty state for zero-content situations (first use, no results, filtered to
 * nothing, missing resource, restricted). Presentation-only: deciding *which*
 * empty state applies is application logic.
 *
 * Usable two ways — a convenience prop API for the common case, or the
 * compound parts (`EmptyStateMedia`, `EmptyStateTitle`, …) for full control.
 * Composed content (`children`) takes precedence over the convenience props.
 */
const emptyStateVariants = cva(
  'flex w-full flex-col items-center text-center',
  {
    variants: {
      variant: {
        compact: 'gap-1.5 px-4 py-6',
        default: 'gap-2 px-6 py-10',
        // Keep page empty states centered in the viewport, independent of content length.
        // A page state's title is the page heading, so it gets heading sizing.
        page: 'gap-2 min-h-[60svh] justify-center px-6 py-16 **:data-[slot=empty-state-title]:text-xl **:data-[slot=empty-state-title]:font-semibold **:data-[slot=empty-state-description]:text-sm',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

interface EmptyStateOwnProps extends VariantProps<typeof emptyStateVariants> {
  icon?: LucideIcon
  title?: React.ReactNode
  /** Element for `title`. Defaults to `h1` for `page`, otherwise `p`. */
  titleAs?: 'p' | 'h1' | 'h2' | 'h3'
  description?: React.ReactNode
  /** Primary action(s), e.g. a Button. */
  action?: React.ReactNode
}

export interface EmptyStateProps
  extends
    Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>,
    EmptyStateOwnProps {}

function EmptyState({
  variant,
  icon: Icon,
  title,
  titleAs = variant === 'page' ? 'h1' : 'p',
  description,
  action,
  className,
  children,
  ...props
}: EmptyStateProps) {
  return (
    <div
      data-slot="empty-state"
      className={cn(emptyStateVariants({ variant }), className)}
      {...props}
    >
      {children ?? (
        <>
          {Icon && (
            <EmptyStateMedia variant={variant}>
              <Icon aria-hidden className="size-full" />
            </EmptyStateMedia>
          )}
          {title && <EmptyStateTitle as={titleAs}>{title}</EmptyStateTitle>}
          {description && (
            <EmptyStateDescription>{description}</EmptyStateDescription>
          )}
          {action && <EmptyStateActions>{action}</EmptyStateActions>}
        </>
      )}
    </div>
  )
}

function EmptyStateMedia({
  variant,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & Pick<EmptyStateOwnProps, 'variant'>) {
  return (
    <div
      data-slot="empty-state-media"
      aria-hidden
      className={cn(
        'bg-muted/40 text-muted-foreground mb-1 flex items-center justify-center rounded-lg border',
        variant === 'compact'
          ? 'size-8 [&_svg]:size-4'
          : 'size-11 [&_svg]:size-5',
        className,
      )}
      {...props}
    />
  )
}

function EmptyStateTitle({
  as: Element = 'p',
  className,
  ...props
}: React.HTMLAttributes<HTMLElement> & {
  as?: 'p' | 'h1' | 'h2' | 'h3'
}) {
  return (
    <Element
      data-slot="empty-state-title"
      className={cn(
        'text-foreground text-sm font-medium text-balance',
        className,
      )}
      {...props}
    />
  )
}

function EmptyStateDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      data-slot="empty-state-description"
      className={cn(
        'text-muted-foreground max-w-sm text-xs leading-5 text-pretty',
        className,
      )}
      {...props}
    />
  )
}

function EmptyStateActions({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="empty-state-actions"
      className={cn(
        'mt-2 flex flex-wrap items-center justify-center gap-2',
        className,
      )}
      {...props}
    />
  )
}

export {
  EmptyState,
  EmptyStateMedia,
  EmptyStateTitle,
  EmptyStateDescription,
  EmptyStateActions,
  emptyStateVariants,
}
