import { Alert, AlertDescription } from '@/components/feedback/alert'

/** Says what a link or a provider just did, above the form it returned to. */
export function Notice({
  error,
  success,
}: {
  error?: string | null
  success?: string | null
}) {
  const text = error ?? success
  if (!text) return null
  return (
    <Alert tone={error ? 'error' : 'success'}>
      {/* The default muted grey is too faint on the red background */}
      <AlertDescription className="text-foreground">{text}</AlertDescription>
    </Alert>
  )
}
