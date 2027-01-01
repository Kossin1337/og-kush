import { mentions, normaliseText } from './paperFilters'
import { normalise, soundsLike } from './search'
import { tellingWords } from './stopWords'

export type SearchKind = 'Strain' | 'Terpene' | 'Paper' | 'History' | 'Page'

export interface SearchEntry {
  kind: SearchKind
  title: string
  href: string
  /** Searched one by one, so a match can say which of them it was. */
  aliases?: string[]
  /** Extra words that should also find this entry, such as smells and authors. The most telling ones come first. */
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

const names = (entry: SearchEntry) => [entry.title, ...(entry.aliases ?? [])]
const split = (text: string) => text.split(/[^\p{L}\p{N}]+/u).map(normalise).filter(Boolean)
/** A paper that mentions something in passing comes after the page about the thing itself. */
const BEHIND: Partial<Record<SearchKind, number>> = { Paper: 2.5, History: 0.5 }

/** Long texts get the same treatment as in the research library, so both find "paranoid" for "paranoia" and count alike. */
const texts = new WeakMap<SearchEntry, string>()
function textOf(entry: SearchEntry): string {
  const known = texts.get(entry)
  if (known !== undefined) return known
  const text = normaliseText(`${names(entry).join(' ')} ${entry.keywords}`)
  texts.set(entry, text)
  return text
}

/** One entry against the words: how good a match it is, lower is better, or nothing. */
function scoreOf(entry: SearchEntry, words: string[], whole: string): { score: number; knownAs?: string } | null {
  const title = normalise(entry.title)
  const name = names(entry).map(normalise).join(' ')
  // Names match anywhere, so "ogkush" works. Longer texts only match where a word begins, so "cat" does not find "indicate".
  const rest = split(entry.keywords)
  const direct = words.map(normalise).every((word) => name.includes(word) || rest.some((known) => known.startsWith(word)))
  const meant = (entry.kind === 'Paper' || entry.kind === 'Page') && words.every((word) => mentions(textOf(entry), word))
  if (!direct && !meant) return null
  const begins = title.startsWith(whole) || split(entry.title).some((word) => word.startsWith(whole))
  const score = title === whole ? 0 : begins ? 1 : title.includes(whole) ? 2 : 3
  // Limonene smells of citrus before anything else, farnesene a little: the earlier the word, the better the match.
  const depth = score === 3 && entry.kind === 'Terpene' ? Math.max(0, rest.findIndex((known) => known.startsWith(whole))) / 100 : 0
  const knownAs = score === 3 ? entry.aliases?.find((alias) => normalise(alias).includes(whole)) : undefined
  return { score: (knownAs ? 2 : score + depth) + (title === whole ? 0 : (BEHIND[entry.kind] ?? 0)), knownAs }
}

interface Scored {
  hit: SearchHit
  score: number
}

function matching(entries: SearchEntry[], words: string[]): Scored[] {
  const whole = words.map(normalise).join('')
  return entries.flatMap((entry) => {
    const found = scoreOf(entry, words, whole)
    return found ? [{ hit: { ...entry, knownAs: found.knownAs }, score: found.score }] : []
  })
}

/**
 * Every word must appear; title matches beat the rest, and among them names that start with the query. When that finds
 * nothing, it listens to the question ("does weed help sleep"), then forgives spelling, then settles for one of the words.
 */
export function searchSite(entries: SearchEntry[], query: string): SearchHit[] {
  const words = normaliseText(query).split(' ').filter(Boolean)
  if (words.length === 0) return []
  const telling = tellingWords(words)
  let scored = matching(entries, words)
  if (scored.length === 0 && telling.length < words.length) scored = matching(entries, telling)
  if (scored.length === 0) {
    const asked = telling.join(' ')
    scored = entries
      .filter((entry) => [...names(entry), ...(entry.kind === 'Terpene' ? split(entry.keywords) : [])].some((part) => soundsLike(asked, part)))
      .map((entry) => ({ hit: { ...entry, knownAs: undefined, close: true as const }, score: 9 }))
  }
  if (scored.length === 0 && telling.length > 1) {
    const best = new Map<string, Scored>()
    telling.filter((word) => word.length > 2).forEach((word, index) =>
      matching(entries, [word]).forEach(({ hit, score }) => {
        const known = best.get(hit.href)
        if (!known || score + index < known.score) best.set(hit.href, { hit, score: score + index })
      }),
    )
    scored = [...best.values()]
  }
  return scored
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
