import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

/** False until React has taken over the server's HTML. */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
}
