'use client'

import { useSearchParams } from 'next/navigation'
import { useState } from 'react'

/**
 * Query string held in the URL and in local state. Local state answers typing at once; the router reports
 * URL changes a moment later. Changes we wrote ourselves are ignored when they come back, so fast typing is
 * never undone, while links and the back button still take effect.
 */
export function useUrlQuery(): [string, (next: string) => void] {
  const url = useSearchParams().toString()
  const [state, setState] = useState<{ query: string; seen: string; written: string[] }>({
    query: url,
    seen: url,
    written: [],
  })

  if (state.seen !== url) {
    const index = state.written.indexOf(url)
    setState(
      index >= 0
        ? { ...state, seen: url, written: state.written.slice(index + 1) }
        : { query: url, seen: url, written: [] },
    )
  }

  const write = (next: string) => {
    setState((current) => ({ ...current, query: next, written: [...current.written, next] }))
    window.history.replaceState(null, '', next ? `?${next}` : window.location.pathname)
  }
  return [state.query, write]
}
