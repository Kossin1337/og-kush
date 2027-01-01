import { usePathname, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { DEFAULT_STRAIN } from './slim'

/**
 * The selected strain lives in the address, so links, reload and the back button all work.
 * `named` says whether the address names a strain; if not, the default one is selected. Selecting null takes the strain out of the address.
 * Next keeps useSearchParams in step with history.pushState, without asking the server for the page again.
 */
export function useStrain(ids: string[]): [selected: string, select: (id: string | null) => void, named: boolean] {
  const path = usePathname()
  const requested = useSearchParams().get('strain')
  const named = requested !== null && ids.includes(requested)
  const selected = named ? requested : ids.includes(DEFAULT_STRAIN) ? DEFAULT_STRAIN : (ids[0] ?? '')
  const select = useCallback(
    (id: string | null) => {
      window.history.pushState(null, '', id === null ? path : `${path}?strain=${encodeURIComponent(id)}`)
    },
    [path],
  )
  return [selected, select, named]
}

/** Brings a section into view after a choice made elsewhere on the page. */
export const showSection = (id: string) => {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById(id)?.scrollIntoView({ behavior: still ? 'instant' : 'smooth' })
}

/** True for a click that should stay on the page; false when the visitor wants a new tab or window. */
export const plainClick = (event: { metaKey: boolean; ctrlKey: boolean; shiftKey: boolean }) => !event.metaKey && !event.ctrlKey && !event.shiftKey
