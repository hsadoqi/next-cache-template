import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'

/**
 * Keeps existing content visible, but not interactive, while it refreshes.
 * Put the control that starts the refresh outside, or it loses keyboard focus.
 */
export const LoadingOverlay = ({
  loading,
  label = 'Refreshing…',
  className,
  children,
}: {
  loading: boolean
  label?: string
  className?: string
  children: React.ReactNode
}) => {
  return (
    <div className={cn('relative', className)} aria-busy={loading}>
      <div
        inert={loading}
        className={cn('transition-opacity', loading && 'opacity-40')}
      >
        {children}
      </div>
      {/* Always mounted: screen readers announce changes inside a live region
          more reliably than a region that appears with its text. */}
      <div
        role="status"
        className="pointer-events-none absolute inset-0 grid place-items-center"
      >
        {loading && (
          <span className="bg-background inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium shadow-sm">
            <Spinner aria-hidden />
            {label}
          </span>
        )}
      </div>
    </div>
  )
}
