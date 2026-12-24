'use client'

import { useEffect, useState } from 'react'

import { feedbackTiming } from '@/lib/feedback/timing'

/**
 * Holds a pending state on screen for at least `minimum` ms once it starts,
 * so a fast save shows "Saving…" long enough to read instead of flickering.
 * The real request is never delayed; only its pending presentation is.
 */
export function useMinimumPending(
  pending: boolean,
  minimum: number = feedbackTiming.pendingMinimum,
): boolean {
  const [holding, setHolding] = useState(pending)
  const [wasPending, setWasPending] = useState(pending)

  // A new pending run starts the hold (adjusted during render, not in an
  // effect, so the first pending frame is already held).
  if (pending !== wasPending) {
    setWasPending(pending)
    if (pending) setHolding(true)
  }

  useEffect(() => {
    if (!holding) return
    const timer = setTimeout(() => setHolding(false), minimum)
    return () => clearTimeout(timer)
  }, [holding, minimum])

  return pending || holding
}
