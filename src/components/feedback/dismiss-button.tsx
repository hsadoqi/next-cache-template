import { X } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

/** The close control shared by dismissible surfaces (Alert, Banner). */
export function DismissButton({
  label = 'Dismiss',
  className,
  ...props
}: Omit<React.ComponentProps<typeof Button>, 'children' | 'aria-label'> & {
  label?: string
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      aria-label={label}
      className={cn('text-muted-foreground shrink-0', className)}
      {...props}
    >
      <X aria-hidden />
    </Button>
  )
}
