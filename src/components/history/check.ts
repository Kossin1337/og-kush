import type { Source, Verification } from '@/lib/types'

/** How far we got with the sources of one claim: the best check among them. */
export type Check = 'opened' | 'abstract' | 'excerpt'

const CHECK: Record<Verification, Check> = { 'full-text': 'opened', dataset: 'opened', abstract: 'abstract', 'search-snippet': 'excerpt' }
const ORDER: Check[] = ['opened', 'abstract', 'excerpt']

/**
 * `states: false` marks a page that we read but that does not say this itself: it names the plant, or only a part of the
 * story. Such a page is further reading and never counts as the source of the claim.
 */
type Checkable = Pick<Source, 'verification'> & { states?: boolean }

const says = ({ states }: Checkable) => states !== false
const isExcerpt = ({ verification }: Checkable) => CHECK[verification] === 'excerpt'

/** Null when no source says it. */
export const checkOf = (sources: Checkable[]): Check | null =>
  ORDER.find((check) => sources.some((source) => says(source) && CHECK[source.verification] === check)) ?? null

/** For tight spaces, next to one link. */
export const CHECK_LABEL: Record<Check, string> = {
  opened: 'Source opened',
  abstract: 'Abstract read',
  excerpt: 'Search excerpt only',
}

/** What the marks mean. Said once per page, with the confidence labels. */
export const CHECK_MEANING: Record<Check, string> = {
  opened: 'We opened at least one source, and the page itself says this.',
  abstract: 'We read the summary of a paper, but not the paper.',
  excerpt: 'We saw the claim in the preview a search engine shows, and have not opened the source itself. We show it more quietly. Read it with care.',
}

/** What a claim rests on: the sources we opened, or else the abstracts we read. The rest is further reading: excerpts, and pages that we read but that do not say it. */
export function splitSources<T extends Checkable>(sources: T[]): { proof: T[]; further: T[]; read: T[] } {
  const read = sources.filter((source) => !says(source))
  const rest = sources.filter(says)
  // Nothing opened: then the excerpts are all there is, and not an extra.
  return rest.every(isExcerpt) ? { proof: rest, further: [], read } : { proof: rest.filter((source) => !isExcerpt(source)), further: rest.filter(isExcerpt), read }
}

/** The check of a claim in full words, for a card that lists its sources. */
export function checkText(sources: Checkable[]): string {
  const check = checkOf(sources)
  if (!check) return 'No source'
  if (check === 'excerpt') return 'Seen only in search excerpts'
  if (check === 'abstract') return 'Only an abstract read'
  const opened = sources.filter((source) => says(source) && CHECK[source.verification] === 'opened').length
  return opened === 1 ? CHECK_LABEL.opened : `${opened} sources opened`
}

export interface ClaimCount extends Record<Check, number> {
  total: number
}

/** How many claims (events, origin stories, family links) have an opened source, and how many do not. Each claim counts once, at its best source. */
export function countClaims(claims: { sources: Checkable[] }[]): ClaimCount {
  const count: ClaimCount = { total: claims.length, opened: 0, abstract: 0, excerpt: 0 }
  for (const { sources } of claims) count[checkOf(sources) ?? 'excerpt'] += 1
  return count
}

/** Pages we know only from an excerpt, in `beside`: next to a better source, `alone`: where nothing better holds the claim up. Each page counts once. */
export function countExcerpts(claims: { sources: (Checkable & Pick<Source, 'url'>)[] }[]): { beside: number; alone: number } {
  const seen = (test: (check: Check | null) => boolean) =>
    new Set(claims.flatMap(({ sources }) => (test(checkOf(sources)) ? sources.filter(isExcerpt).map(({ url }) => url) : [])))
  const better = new Set(claims.flatMap(({ sources }) => sources.filter((source) => !isExcerpt(source)).map(({ url }) => url)))
  const alone = seen((check) => check === 'excerpt')
  const beside = seen((check) => check !== 'excerpt')
  return { beside: [...beside].filter((url) => !alone.has(url) && !better.has(url)).length, alone: [...alone].filter((url) => !better.has(url)).length }
}
