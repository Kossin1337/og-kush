import type { Source, Verification } from '@/lib/types'

/** How far we got with the sources of one claim: the best check among them. */
export type Check = 'opened' | 'abstract' | 'excerpt'

const CHECK: Record<Verification, Check> = { 'full-text': 'opened', dataset: 'opened', abstract: 'abstract', 'search-snippet': 'excerpt' }
const ORDER: Check[] = ['opened', 'abstract', 'excerpt']

/** Null when there is no source at all. */
export const checkOf = (sources: Pick<Source, 'verification'>[]): Check | null =>
  ORDER.find((check) => sources.some(({ verification }) => CHECK[verification] === check)) ?? null

/** For tight spaces, next to one link. */
export const CHECK_LABEL: Record<Check, string> = {
  opened: 'Source opened',
  abstract: 'Abstract read',
  excerpt: 'Search excerpt only',
}

/** What the marks mean. Said once per page, with the confidence labels. */
export const CHECK_MEANING: Record<Check, string> = {
  opened: 'We opened at least one of the sources and checked the claim against it.',
  abstract: 'We read the summary of a paper, but not the paper.',
  excerpt: 'We saw the claim in the preview a search engine shows, and have not opened the source itself. Read it with care.',
}

/** How many of the sources we opened, in full words, for a card that lists them. */
export function checkText(sources: Pick<Source, 'verification'>[]): string {
  const total = sources.length
  const check = checkOf(sources)
  if (!check) return 'No source'
  if (check === 'excerpt') return 'Seen only in search excerpts'
  if (check === 'abstract') return 'Only an abstract read'
  const opened = sources.filter(({ verification }) => CHECK[verification] === 'opened').length
  if (total === 1) return CHECK_LABEL.opened
  return opened === total ? 'All sources opened' : `${opened} of ${total} sources opened`
}
