import { Button } from '@/components/ui/button'
import { DialogClose, DialogFooter } from '@/components/ui/dialog'

/** Cancel, beside the button that submits the form. */
export function DialogActions({
  pending,
  children,
}: {
  pending: boolean
  children: React.ReactNode
}) {
  return (
    <DialogFooter>
      <DialogClose
        disabled={pending}
        render={<Button variant="outline" className="h-10 px-4 text-sm" />}
      >
        Cancel
      </DialogClose>
      {children}
    </DialogFooter>
  )
}
