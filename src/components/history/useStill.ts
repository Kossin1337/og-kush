import { useSyncExternalStore } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

const subscribe = (changed: () => void) => {
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', changed)
  return () => media.removeEventListener('change', changed)
}

/** True for readers who asked for less motion. Unlike framer's hook it agrees with the server on the first render. */
export const useStill = () => useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false)
