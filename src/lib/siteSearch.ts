import { normalise } from './search'

export type SearchKind = 'Strain' | 'Terpene' | 'Paper' | 'History' | 'Page'

export interface SearchEntry {
  kind: SearchKind
  title: string
  href: string
  /** Extra words that should also find this entry: aliases, aromas, authors. */
  keywords: string
}

const KIND_ORDER: SearchKind[] = ['Strain', 'Terpene', 'Page', 'History', 'Paper']

/** Every word of the query must appear; title matches beat keyword matches, then prefixes beat the rest. */
export function searchSite(entries: SearchEntry[], query: string, limit = 12): SearchEntry[] {
  const words = query.split(/\s+/).map(normalise).filter(Boolean)
  const whole = words.join('')
  if (!whole) return []
  return entries
    .flatMap((entry) => {
      const title = normalise(entry.title)
      const all = title + normalise(entry.keywords)
      if (!words.every((word) => all.includes(word))) return []
      const score = title === whole ? 0 : title.startsWith(whole) ? 1 : title.includes(whole) ? 2 : 3
      return [{ entry, score }]
    })
    .sort(
      (a, b) =>
        a.score - b.score ||
        KIND_ORDER.indexOf(a.entry.kind) - KIND_ORDER.indexOf(b.entry.kind) ||
        a.entry.title.localeCompare(b.entry.title),
    )
    .slice(0, limit)
    .map(({ entry }) => entry)
}
