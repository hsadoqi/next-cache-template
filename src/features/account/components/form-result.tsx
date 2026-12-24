import { FieldFeedback } from '@/components/feedback/field-feedback'

/**
 * What happened after submitting. Both lines are always in the page, because
 * screen readers only announce text added to an element that already exists.
 */
export function FormResult({
  error,
  success,
}: {
  error?: string
  success?: string
}) {
  return (
    // While both are empty, take back the gap the form leaves around this
    <div className="not-has-[p:not(:empty)]:-mt-4">
      <FieldFeedback role="alert" message={error} className="text-sm" />
      <FieldFeedback
        role="status"
        tone="success"
        message={success}
        className="text-sm"
      />
    </div>
  )
}
