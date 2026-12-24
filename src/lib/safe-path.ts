import type { Route } from 'next'

const HOME = '/dashboard'

/** Cleans a "return to" address from the URL, so it can't lead to another site. */
export function safePath(value: unknown) {
  const base = 'http://app.local'
  if (typeof value !== 'string' || !value) return HOME
  if (!URL.canParse(value, base)) return HOME
  const url = new URL(value, base)
  const path = url.pathname + url.search
  return url.origin === base && !path.startsWith('//') ? path : HOME
}

/** Adds ?next= to a path, so the page asked for survives the steps in between. */
export function withNext(path: Route, next: unknown) {
  const target = safePath(next)
  if (target === HOME) return path // where people end up anyway
  const separator = path.includes('?') ? '&' : '?'
  return `${path}${separator}next=${encodeURIComponent(target)}` as Route
}

/** The ?next= of the page that is open. Browser only. */
export function currentNext() {
  return new URLSearchParams(window.location.search).get('next')
}
