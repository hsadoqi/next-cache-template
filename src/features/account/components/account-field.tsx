import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { useId } from 'react'

export function AccountField({
  name,
  label,
  description,
  ...props
}: { name: string; label: string; description?: string } & Omit<
  React.ComponentProps<typeof Input>,
  'id' | 'name' | 'className'
>) {
  // Not the name: Next keeps the last page in the document, hidden, and its
  // form can have a field with the same name
  const id = useId()
  const descriptionId = `${id}-description`
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        name={name}
        required
        aria-describedby={description ? descriptionId : undefined}
        {...props}
      />
      {description && (
        <FieldDescription id={descriptionId}>{description}</FieldDescription>
      )}
    </Field>
  )
}

/** Better Auth's limits, so the browser can point at the field first. */
export function NewPasswordField({ label = 'New password' }) {
  return (
    <AccountField
      name="newPassword"
      label={label}
      description="At least 8 characters."
      type="password"
      autoComplete="new-password"
      minLength={8}
      maxLength={128}
    />
  )
}

export function ConfirmPasswordField() {
  return (
    <AccountField
      name="confirmPassword"
      label="New password again"
      type="password"
      autoComplete="new-password"
      maxLength={128}
    />
  )
}
