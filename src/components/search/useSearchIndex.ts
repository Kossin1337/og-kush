import { useCallback, useState } from 'react'
import type { SearchEntry } from '@/lib/siteSearch'

let request: Promise<SearchEntry[]> | null = null

/** One download for the whole visit, however many search fields ask for it. A failed one is tried again next time. */
export const fetchIndex = () =>
  (request ??= fetch('/search-index.json')
    .then((response) => {
      if (!response.ok) throw new Error(String(response.status))
      return response.json() as Promise<SearchEntry[]>
    })
    .catch((error: unknown) => {
      request = null
      throw error
    }))

export function useSearchIndex() {
  const [entries, setEntries] = useState<SearchEntry[] | null>(null)
  const [failed, setFailed] = useState(false)
  const load = useCallback(() => {
    setFailed(false)
    fetchIndex().then(setEntries, () => setFailed(true))
  }, [])
  return { entries, failed, load }
}
