import { useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { DEFAULT_STRAIN } from './slim'


export const strainHref = (id: string, target = 'atlas') => `/history?strain=${encodeURIComponent(id)}#${target}`

/**
 * The selected strain lives in the address, so links, reload and the back button all work.
 * Next keeps useSearchParams in step with history.pushState, without asking the server for the page again.
 */
export function useStrain(ids: string[]): [string, (id: string) => void] {
  const requested = useSearchParams().get('strain')
  const selected = requested && ids.includes(requested) ? requested : ids.includes(DEFAULT_STRAIN) ? DEFAULT_STRAIN : (ids[0] ?? '')
  const select = useCallback((id: string) => {
    window.history.pushState(null, '', `/history?strain=${encodeURIComponent(id)}`)
  }, [])
  return [selected, select]
}

/** Brings a section into view after a choice made elsewhere on the page. */
export const showSection = (id: string) => {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  // A smooth scroll across the whole journey would play every era on the way.
  document.getElementById(id)?.scrollIntoView({ behavior: still || Math.abs(document.getElementById(id)!.getBoundingClientRect().top) > 1500 ? 'instant' : 'smooth' })
}
