const HOME = '/dashboard'

/** Cleans a "return to" address from the URL, so it can't lead to another site. */
export function safePath(value: string | null) {
  const base = 'http://app.local'
  if (!value || !URL.canParse(value, base)) return HOME
  const url = new URL(value, base)
  const path = url.pathname + url.search
  return url.origin === base && !path.startsWith('//') ? path : HOME
}
