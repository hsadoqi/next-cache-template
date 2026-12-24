import { FieldFeedback } from '@/components/feedback/field-feedback'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { useId } from 'react'

export type AccountFieldProps = {
  name: string
  label: string
  description?: string
  error?: string
  /** Beside the input, like a Show button. */
  trailing?: React.ReactNode
  /** Below the input, about what is typed so far. */
  feedback?: React.ReactNode
} & Omit<React.ComponentProps<typeof Input>, 'id' | 'name' | 'className'>

export function AccountField({
  name,
  label,
  description,
  error,
  trailing,
  feedback,
  ...props
}: AccountFieldProps) {
  // Not the name: Next keeps the last page in the document, hidden, and its
  // form can have a field with the same name
  const id = useId()
  const ids = {
    description: description && `${id}-description`,
    feedback: feedback ? `${id}-feedback` : undefined,
    error: error && `${id}-error`,
  }
  return (
    <Field>
      <FieldLabel htmlFor={id} className="text-sm">
        {label}
      </FieldLabel>
      {description && (
        <FieldDescription id={ids.description} className="text-sm">
          {description}
        </FieldDescription>
      )}
      <div className="flex gap-2">
        <Input
          id={id}
          name={name}
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={
            Object.values(ids).filter(Boolean).join(' ') || undefined
          }
          // 16px on phones: iOS zooms in on anything smaller
          className="h-10 px-3 text-base md:text-sm"
          {...props}
        />
        {trailing}
      </div>
      {feedback && <div id={ids.feedback}>{feedback}</div>}
      {error && (
        <FieldFeedback id={ids.error} message={error} className="text-sm" />
      )}
    </Field>
  )
}
