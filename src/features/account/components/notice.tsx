import { Alert, AlertDescription } from '@/components/feedback/alert'

/** Says what a link or a provider just did, above the form it returned to. */
export function Notice({
  error,
  success,
  info,
}: {
  error?: string | null
  success?: string | null
  info?: string | null
}) {
  const text = error ?? success ?? info
  if (!text) return null
  return (
    <Alert tone={error ? 'error' : success ? 'success' : 'info'}>
      {/* The default muted grey is too faint on the red background */}
      <AlertDescription className="text-foreground">{text}</AlertDescription>
    </Alert>
  )
}
