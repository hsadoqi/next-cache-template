/** The feedback system's timing thresholds, in milliseconds. */
export const feedbackTiming = {
  /** A pending button stays pending at least this long, so it doesn't flicker. */
  pendingMinimum: 400,
  /** A toast with no action. */
  toast: 6_000,
  /** A toast that carries an action, such as Undo. */
  toastWithAction: 10_000,
} as const
