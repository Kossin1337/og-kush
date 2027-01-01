import { type LibraryEntry, matchesQuery, mentions, normaliseText, queryText, type Question } from './paperFilters'
import { topicsAsked } from './questions'
import { tellingWords } from './stopWords'

export interface PaperSearch {
  /** The topic pages the words ask about, best first. */
  asked: Question[]
  /** What the words name besides the topic, such as "limonene" in "limonene for sleep". */
  named: string[]
  matches: (entry: LibraryEntry) => boolean
}

const NAMES = ['thc', 'cbd', 'rat', 'rats', 'mouse', 'mice', 'animal', 'animals', 'cells', 'nabiximols', 'dronabinol']

/** Words that name something in the library: a terpene, an author, a year, a substance, an animal. */
export const namesIn = (entries: LibraryEntry[]): Set<string> =>
  new Set([
    ...NAMES,
    ...entries.flatMap(({ terpenes, authors, year }) =>
      normaliseText([...terpenes, authors, year].filter(Boolean).join(' '))
        .split(' ')
        .filter((word) => word.length > 3),
    ),
  ])

/**
 * Reads a search as a question first. "Can I drive after smoking" is about driving, so it finds every paper filed under
 * driving, whatever words the paper uses, and every paper that mentions all the words. Anything else the words name
 * narrows the topic: "limonene for sleep" finds the sleep papers that mention limonene.
 */
export function readSearch(query: string, questions: Question[], names: Set<string>): PaperSearch {
  const asked = topicsAsked(query).flatMap((slug) => questions.filter(({ key }) => key === slug))
  const filed = new Set(asked.flatMap(({ ids }) => ids))
  const words = tellingWords(queryText(query).split(' ').filter(Boolean))
  const named = words.filter((word) => names.has(word) && topicsAsked(word).length === 0)
  return {
    asked,
    named,
    matches: (entry) =>
      matchesQuery(entry, query) ||
      (filed.has(entry.id) &&
        named.every((word) => mentions(normaliseText([entry.title, entry.finding, entry.limitations, entry.interests, entry.authors, entry.year, ...entry.terpenes].join(' ')), word))),
  }
}
