import { LoadingState } from '@/components/feedback/loading-state'

export default function SiteLoading() {
  return (
    <LoadingState
      size="lg"
      title="Loading page…"
      description="Please wait while we load the content."
    />
  )
}
