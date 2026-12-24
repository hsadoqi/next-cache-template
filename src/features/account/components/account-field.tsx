import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

export function AccountField({
  name,
  label,
  ...props
}: { name: string; label: string } & Omit<
  React.ComponentProps<typeof Input>,
  'id' | 'name' | 'className'
>) {
  return (
    <Field>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <Input id={name} name={name} required {...props} />
    </Field>
  )
}
