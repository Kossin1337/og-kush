import { mentions, normaliseText, queryText } from './paperFilters'
import { gapIn, type Gap } from './gaps'
import type { LawStatus } from './laws'
import { topicsMisspelt, understand } from './questions'
import { normalise, soundsLike } from './search'
import { asksForSmell, smellHref, smellsNamed, withoutSmellTalk } from './smells'
import { tellingWords } from './stopWords'

export type SearchKind = 'Strain' | 'Terpene' | 'Paper' | 'History' | 'Page' | 'Law'

export interface SearchEntry {
  kind: SearchKind
  title: string
  href: string
  /** Searched one by one, so a match can say which of them it was. */
  aliases?: string[]
  /** Extra words that should also find this entry, such as smells and authors. The most telling ones come first. */
  keywords: string
  /** What the law says, for a country or a state. */
  law?: LawStatus
  /** A few are offered before anything is typed. */
  popular?: true
}

export interface SearchHit extends SearchEntry {
  /** The other name that matched, when the title does not. */
  knownAs?: string
  /** Found only by allowing for spelling slips. */
  close?: true
  /** The one word of the question that found it, when nothing has all of them. */
  by?: string
}

export interface SearchGroup {
  kind: SearchKind
  hits: SearchHit[]
  total: number
}

const KIND_ORDER: SearchKind[] = ['Strain', 'Terpene', 'Page', 'Law', 'History', 'Paper']
const SHOWN: Record<SearchKind, number> = { Strain: 6, Terpene: 4, Page: 3, Law: 4, History: 4, Paper: 4 }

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
  // Papers go by the rule of the library alone: inside names, "hot" would also find "psychotic".
  const direct = entry.kind !== 'Paper' && words.map(normalise).every((word) => name.includes(word) || rest.some((known) => known.startsWith(word)))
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
 * A whole title comes first, then what the question is about ("where does OG Kush come from"), then every entry that has
 * all the words. Only when none of that finds anything it forgives spelling, and then settles for one of the words.
 */
export function searchSite(entries: SearchEntry[], query: string): SearchHit[] {
  const words = queryText(query).split(' ').filter(Boolean)
  if (words.length === 0) return []
  const telling = asksForSmell(query) ? withoutSmellTalk(tellingWords(words)) : tellingWords(words)
  let meant = understand(entries, query)
  let scored = matching(entries, words)
  // "Petrol" or "citrusy" names nothing of ours, but it is a smell.
  if (meant.length === 0 && !scored.some(({ hit }) => hit.kind !== 'Paper')) {
    meant = smellsNamed(telling.join(' ')).flatMap((smell) => entries.filter(({ href }) => href === smellHref(smell)))
  }
  // No strain is described as roses, but geraniol smells of them.
  if (meant.length === 0 && asksForSmell(query)) {
    const singular = telling.map((word) => word.replace(/(?<=\w{3})s$/, ''))
    meant = matching(entries.filter(({ kind }) => kind === 'Terpene'), singular)
      .sort((a, b) => a.score - b.score)
      .map(({ hit }) => hit)
  }
  if (scored.length === 0 && telling.length < words.length) {
    scored = matching(entries, telling).filter((found) => telling.every((word) => named(word)(found)))
  }
  if (scored.length === 0 && meant.length === 0) {
    meant = topicsMisspelt(telling).flatMap((slug) => entries.filter(({ href }) => href === `/research/about/${slug}`).map((hit) => ({ ...hit, close: true as const })))
  }
  // We know that we have nothing on it, so one shared word would only mislead.
  const gap = gapIn(query)
  if (gap && !scored.some(({ score }) => score < 2)) {
    scored = []
    const { instead } = gap
    if (instead && !meant.some(({ href }) => href === instead.href)) meant = [...meant, { kind: 'Page', keywords: '', ...instead }]
  }
  if (scored.length === 0 && meant.length === 0 && !gap) {
    const asked = telling.join(' ')
    scored = entries
      .filter((entry) => [...names(entry), ...(entry.kind === 'Terpene' ? split(entry.keywords) : [])].some((part) => soundsLike(asked, part)))
      .map((entry) => ({ hit: { ...entry, knownAs: undefined, close: true as const }, score: 9 }))
  }
  if (scored.length === 0 && meant.length === 0 && !gap && telling.length > 1) {
    const best = new Map<string, Scored>()
    const papers: Scored[][] = []
    telling.filter((word) => word.length > 2).forEach((word, index) => {
      const found = matching(entries, [word]).filter(named(word)).map(({ hit, score }) => ({ hit: { ...hit, by: word }, score: score + index }))
      papers.push(found.filter(({ hit }) => hit.kind === 'Paper'))
      for (const one of found.filter(({ hit }) => hit.kind !== 'Paper')) {
        const known = best.get(one.hit.href)
        if (!known || one.score < known.score) best.set(one.hit.href, one)
      }
    })
    // Papers go by one word only, the rarest, so that what we promise is what the library then finds.
    const rarest = papers.filter((found) => found.length > 0).sort((a, b) => a.length - b.length)[0] ?? []
    scored = [...best.values(), ...rarest]
  }
  let sorted = scored
    .sort(
      (a, b) =>
        a.score - b.score ||
        KIND_ORDER.indexOf(a.hit.kind) - KIND_ORDER.indexOf(b.hit.kind) ||
        a.hit.title.localeCompare(b.hit.title),
    )
    .map(({ hit }) => hit)
  // Someone who asked for pine does not want pineapple as well.
  const smell = ({ href }: SearchHit) => href.startsWith(smellHref(''))
  if (meant.some(smell)) sorted = sorted.filter((hit) => !smell(hit))
  // "Haze" is Haze before it is anything else.
  const whole = sorted.filter(({ title }) => normalise(title) === normalise(query))
  // The word-by-word match also knows which nickname it was.
  const all = [...whole, ...meant.map((hit) => sorted.find(({ href }) => href === hit.href) ?? hit), ...sorted]
  return all.filter(({ href }, index) => all.findIndex((hit) => hit.href === href) === index)
}

/** The papers among the hits: how many, and the words that find the same ones in the library. */
export function papersIn(hits: SearchHit[], query: string): { count: number; words: string } {
  const found = hits.filter(({ kind, close }) => kind === 'Paper' && !close)
  return { count: found.length, words: found[0]?.by ?? tellingWords(queryText(query).split(' ').filter(Boolean)).join(' ') }
}

/** What we have to admit about a question, unless it names something of ours: "chem dog" is a strain. */
export const admission = (query: string, hits: SearchHit[]): Gap | undefined =>
  hits.some(({ kind }) => kind === 'Strain' || kind === 'History' || kind === 'Terpene') ? undefined : gapIn(query)

/** A part of a name finds it, but "hit" in a question does not mean White Widow. */
const named = (word: string) => ({ hit }: Scored) =>
  (hit.kind !== 'Strain' && hit.kind !== 'History') || names(hit).flatMap(split).includes(normalise(word))

/** The same results by kind: the kind with the best match first, each with its best few and the full count. */
export function groupHits(hits: SearchHit[]): SearchGroup[] {
  return [...new Set(hits.map(({ kind }) => kind))].map((kind) => {
    const all = hits.filter((hit) => hit.kind === kind)
    return { kind, hits: all.slice(0, SHOWN[kind]), total: all.length }
  })
}
