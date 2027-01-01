import { normalise, soundsLike } from './search'

export type SearchKind = 'Strain' | 'Terpene' | 'Paper' | 'History' | 'Page'

export interface SearchEntry {
  kind: SearchKind
  title: string
  href: string
  /** Extra words that should also find this entry: aliases, aromas, authors. */
  /** Searched one by one, so a match can say which of them it was. */
  aliases?: string[]
  keywords: string
  /** A few are offered before anything is typed. */
  popular?: true
}

export interface SearchHit extends SearchEntry {
  /** The other name that matched, when the title does not. */
  knownAs?: string
  /** Found only by allowing for spelling slips. */
  close?: true
}

export interface SearchGroup {
  kind: SearchKind
  hits: SearchHit[]
  total: number
}

const KIND_ORDER: SearchKind[] = ['Strain', 'Terpene', 'Page', 'History', 'Paper']
const SHOWN: Record<SearchKind, number> = { Strain: 6, Terpene: 4, Page: 3, History: 4, Paper: 4 }

const text = (entry: SearchEntry) => [entry.title, ...(entry.aliases ?? []), entry.keywords]

/** Every word of the query must appear; title matches beat the rest, and among them names that start with the query. */
export function searchSite(entries: SearchEntry[], query: string): SearchHit[] {
  const words = query.split(/\s+/).map(normalise).filter(Boolean)
  const whole = words.join('')
  if (!whole) return []
  const scored = entries.flatMap((entry) => {
    const title = normalise(entry.title)
    const all = text(entry).map(normalise).join('')
    if (!words.every((word) => all.includes(word))) return []
    const score = title === whole ? 0 : title.startsWith(whole) ? 1 : title.includes(whole) ? 2 : 3
    const knownAs = score === 3 ? entry.aliases?.find((alias) => normalise(alias).includes(whole)) : undefined
    return [{ hit: { ...entry, knownAs }, score: knownAs ? 2 : score }]
  })
  const close = scored.length > 0 ? [] : entries.filter((entry) => text(entry).some((part) => soundsLike(query, part)))
  return [...scored, ...close.map((entry) => ({ hit: { ...entry, knownAs: undefined, close: true as const }, score: 4 }))]
    .sort(
      (a, b) =>
        a.score - b.score ||
        KIND_ORDER.indexOf(a.hit.kind) - KIND_ORDER.indexOf(b.hit.kind) ||
        a.hit.title.localeCompare(b.hit.title),
    )
    .map(({ hit }) => hit)
}

/** The same results by kind: the kind with the best match first, each with its best few and the full count. */
export function groupHits(hits: SearchHit[]): SearchGroup[] {
  return [...new Set(hits.map(({ kind }) => kind))].map((kind) => {
    const all = hits.filter((hit) => hit.kind === kind)
    return { kind, hits: all.slice(0, SHOWN[kind]), total: all.length }
  })
}
