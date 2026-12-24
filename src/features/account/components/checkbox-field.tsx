import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldLabel } from '@/components/ui/field'
import { useId } from 'react'

/**
 * Keep the value in state and don't read it from the FormData: React resets a
 * form after its action, which ticks the hidden input again but not the box.
 */
export function CheckboxField({
  label,
  checked,
  onCheckedChange,
}: {
  label: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  const id = useId()
  return (
    <Field orientation="horizontal" className="w-auto">
      <Checkbox id={id} checked={checked} onCheckedChange={onCheckedChange} />
      <FieldLabel htmlFor={id} className="text-sm">
        {label}
      </FieldLabel>
    </Field>
  )
}
