import { type LibraryEntry, NO_FILTERS, type PaperFilters, type Subject, topicLabel } from './paperFilters'
import { type PaperResult, RESULT_VERB, RESULTS } from './paperResult'
import { sentencesOf } from '@/components/learn/types'
import type { Substance } from './paperSubstance'
import type { EvidenceLevel } from './types'

const TYPE: Record<EvidenceLevel, [one: string, many: string]> = {
  'systematic-review': ['systematic review', 'systematic reviews'],
  rct: ['human trial', 'human trials'],
  observational: ['observational study', 'observational studies'],
  uncontrolled: ['trial without a control group', 'trials without a control group'],
  'reaction-test': ['smell or skin test in people', 'smell or skin tests in people'],
  'case-report': ['case report', 'case reports'],
  review: ['narrative review', 'narrative reviews'],
  animal: ['animal study', 'animal studies'],
  'in-vitro': ['lab study in cells', 'lab studies in cells'],
  chemistry: ['chemical analysis', 'chemical analyses'],
}

/** Reviews and chemistry are not done "in" anyone, so there the kind of paper changes instead. */
const IN: Record<Subject, string> = { people: ' in people', animals: ' in animals', cells: ' in cells', reviews: '', chemistry: '' }
const KIND: Partial<Record<Subject, string>> = { reviews: 'other review', chemistry: 'chemistry paper' }

const GIVEN: Record<Substance, string> = {
  cannabis: ' that tested cannabis or cannabinoids',
  both: ' that tested terpenes with cannabinoids',
  terpene: ' that tested a terpene, plant oil or mixture without cannabis',
}

const isType = (type: string): type is EvidenceLevel => type in TYPE

/** Lower-cases the first letter, but leaves THC and CBD alone. */
const inSentence = (label: string) => (/^[A-Z][a-z]/.test(label) ? label.charAt(0).toLowerCase() + label.slice(1) : label)

const join = (parts: string[], word: string) =>
  parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} ${word} ${parts.at(-1)}`

/** The filters and their result as one plain sentence: "2 papers on sleep found no clear effect". */
export function resultSentence(
  shown: LibraryEntry[],
  filters: PaperFilters,
  terpeneName: (id: string) => string = (id) => id.replace(/-/g, ' '),
  /** The topics and names a search was understood to be about. Without them it is taken word by word. */
  asked: string[] = [],
  named: string[] = [],
): string {
  const count = shown.length
  const one = count === 1
  const plain = { ...filters, sort: NO_FILTERS.sort }
  const unfiltered = Object.entries(plain).every(([key, value]) =>
    Array.isArray(value) ? value.length === 0 : (typeof value === 'string' ? value.trim() : value) === NO_FILTERS[key as keyof PaperFilters],
  )
  if (unfiltered) return `${shown.filter(({ subject }) => subject === 'people').length} of our ${count} papers studied people`

  const words = asked.length > 0 ? named.join(' ') : filters.q.trim()
  const about = [
    ...asked,
    filters.terpene && inSentence(terpeneName(filters.terpene)), filters.topic && inSentence(topicLabel(filters.topic))].filter(Boolean)
  const kind = isType(filters.type)
    ? TYPE[filters.type][one ? 0 : 1]
    : `${(filters.who && KIND[filters.who]) || 'paper'}${one ? '' : 's'}`
  const where = filters.who && !isType(filters.type) ? IN[filters.who] : ''
  const subject = [
    count === 0 ? 'No' : count,
    ` ${kind}`,
    about.length > 0 ? ` on ${join(about, 'and')}` : '',
    where,
    filters.since ? ` from ${filters.since} on` : '',
    filters.given ? GIVEN[filters.given] : '',
  ].join('')
  const found = join(filters.found.map((result) => RESULT_VERB[result][one ? 0 : 1]), 'or')
  if (words && found) return `${subject} with “${words}” ${found}`
  if (words) return `${subject} ${one ? 'mentions' : 'mention'} “${words}”`
  return found ? `${subject} ${found}` : subject
}

export const countResults = (entries: LibraryEntry[]): { result: PaperResult; count: number }[] =>
  RESULTS.map((result) => ({ result, count: entries.filter((entry) => entry.result === result).length }))

/** As many whole sentences as fit, for descriptions. A finding is never cut, because its caveat comes last. */
export function wholeSentences(text: string, room: number): string {
  const kept: string[] = []
  for (const sentence of sentencesOf(text)) {
    if ([...kept, sentence].join(' ').length > room) break
    kept.push(sentence)
  }
  return kept.join(' ')
}
