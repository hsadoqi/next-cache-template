export type FeedbackErrorCode =
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'CONFLICT'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR'

export interface FeedbackError {
  code: FeedbackErrorCode
  /** Shown to the user, so never put internal details here. */
  message: string
  fieldErrors?: Record<string, string[]>
}

/** What a Server Action returns: an expected failure is a value, not a throw. */
export type ActionResult<T> =
  { ok: true; data: T } | { ok: false; error: FeedbackError }

export function actionSuccess<T>(data: T): ActionResult<T> {
  return { ok: true, data }
}

export function actionFailure<T = never>(
  code: FeedbackErrorCode,
  message: string,
  fieldErrors?: Record<string, string[]>,
): ActionResult<T> {
  return { ok: false, error: { code, message, fieldErrors } }
}
