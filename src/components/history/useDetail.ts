import { useEffect, useState } from 'react'
import type { StrainDetail } from './slim'

const cache = new Map<string, Promise<StrainDetail>>()

const load = (id: string) => {
  const found = cache.get(id)
  if (found) return found
  const request = fetch(`/history/strain/${encodeURIComponent(id)}`).then((response) => {
    if (!response.ok) throw new Error(`Strain ${id}: ${response.status}`)
    return response.json() as Promise<StrainDetail>
  })
  cache.set(id, request)
  request.catch(() => cache.delete(id))
  return request
}

/** Story and sources of one strain. `first` came with the page, so the strain in the address needs no request. */
export function useDetail(id: string, first: StrainDetail): StrainDetail | 'loading' | 'failed' {
  const [result, setResult] = useState<{ id: string; value: StrainDetail | 'failed' }>({ id: first.id, value: first })
  useEffect(() => {
    if (id === first.id) return
    let stale = false
    load(id).then(
      (value) => stale || setResult({ id, value }),
      () => stale || setResult({ id, value: 'failed' }),
    )
    return () => {
      stale = true
    }
  }, [id, first.id])
  if (id === first.id) return first
  return result.id === id ? result.value : 'loading'
}
