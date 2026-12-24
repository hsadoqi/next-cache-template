import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'

/**
 * Fills a card, section or page that has nothing to show yet. It waits 200ms
 * before fading in, so fast loads don't flash a spinner.
 */
export const LoadingState = ({
  title = 'Loading…',
  description,
  size = 'md',
  className,
}: {
  title?: string
  description?: string
  size?: 'md' | 'lg'
  className?: string
}) => {
  return (
    <div
      role="status"
      className={cn(
        'animate-in fade-in fill-mode-both flex w-full flex-1 flex-col items-center justify-center gap-4 p-8 text-center delay-200 duration-300',
        className,
      )}
    >
      <Spinner aria-hidden size={size} />
      <div className="space-y-1">
        <p className="text-sm font-medium">{title}</p>
        {description && (
          <p className="text-muted-foreground text-sm">{description}</p>
        )}
      </div>
    </div>
  )
}
