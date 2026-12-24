/**
 * Strips control characters (tab and newlines stay) and caps the length of
 * text that came from outside the app before it is shown.
 */
export function sanitizeText(value: string, maxLength: number): string {
  return (
    value
      // Matching control characters is the point.
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
      .slice(0, maxLength)
  )
}
