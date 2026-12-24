'use client'

import type { ToastManagerAddOptions } from '@base-ui/react/toast'

import { feedbackTiming } from '@/lib/feedback/timing'
import { Toaster, toast as toastManager } from '@/components/ui/toast'

/**
 * Transient notifications. A thin, intent-named layer over the shadcn toast
 * (Base UI `Toast`) — we do not build a notification engine. Mount
 * `<FeedbackToaster />` once near the app root and call `feedbackToast.*` from
 * anywhere on the client.
 *
 * Only use toasts for transient confirmations and out-of-context background
 * results — never for validation, persistent status, or blocking errors, which
 * belong to FieldFeedback / Banner / Alert.
 *
 * Visual styling (surface, icons, stacking, position) lives in `ui/toast.tsx`;
 * this file only owns the call surface.
 */
export type FeedbackToasterProps = React.ComponentProps<typeof Toaster>

/**
 * One app-level queue and one live region. One toast is visible at a time and
 * a newer one replaces the older; timers pause while the pointer or focus is
 * on the toast (Base UI's viewport does that).
 */
function FeedbackToaster({
  timeout = feedbackTiming.toast,
  limit = 1,
  ...props
}: FeedbackToasterProps) {
  return <Toaster timeout={timeout} limit={limit} {...props} />
}

/** Everything `toast.add` accepts, minus what each helper decides itself. */
type ToastOptions = Omit<ToastManagerAddOptions<object>, 'title' | 'type'>

type ToastTitle = NonNullable<ToastManagerAddOptions<object>['title']>

type UndoOptions = Omit<ToastOptions, 'actionProps'> & { actionLabel?: string }

/**
 * Semantic names map to the toast `type`, so calling code reads by intent
 * rather than styling. `error` is announced with `priority: 'high'` (assertive
 * live region) and never auto-dismisses; everything else is polite. A toast
 * with an action stays 10 s instead of 6 s. Callers can still override it.
 */
const feedbackToast = {
  message: (title: ToastTitle, opts?: ToastOptions) =>
    toastManager.add({ title, ...opts }),
  success: (title: ToastTitle, opts?: ToastOptions) =>
    toastManager.add({ title, type: 'success', ...opts }),
  error: (title: ToastTitle, opts?: ToastOptions) =>
    toastManager.add({
      title,
      type: 'error',
      priority: 'high',
      timeout: 0,
      ...opts,
    }),
  warning: (title: ToastTitle, opts?: ToastOptions) =>
    toastManager.add({ title, type: 'warning', ...opts }),
  info: (title: ToastTitle, opts?: ToastOptions) =>
    toastManager.add({ title, type: 'info', ...opts }),
  // `timeout: 0` = no auto-dismiss; a loading toast should live until resolved
  // via `update` / `promise`.
  loading: (title: ToastTitle, opts?: ToastOptions) =>
    toastManager.add({ title, type: 'loading', timeout: 0, ...opts }),
  promise: toastManager.promise,
  update: toastManager.update,
  dismiss: toastManager.close,
  /**
   * Reversible action confirmation. Prefer this over a blocking confirm when
   * the operation is cheap to undo (delete, archive, move).
   */
  undo: (title: ToastTitle, onUndo: () => void, opts?: UndoOptions) => {
    const { actionLabel = 'Undo', ...rest } = opts ?? {}
    return toastManager.add({
      title,
      timeout: feedbackTiming.toastWithAction,
      ...rest,
      actionProps: { children: actionLabel, onClick: onUndo },
    })
  },
}

export { FeedbackToaster, feedbackToast, toastManager as toast }
