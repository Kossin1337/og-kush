import { mentions, normaliseText } from './paperFilters'
import type { SearchEntry } from './siteSearch'
import { tellingWords } from './stopWords'

/** What a topic page says to someone who came with a question of their own. */
export interface Echo {
  href: string
  question: string
  /** A word of the question that the page is not about, and how many papers mention it. */
  word?: string
  papers?: number
  /** They asked for a strain. */
  strain?: true
}

/** A word in more papers than this says little about the question, such as "smoke". */
const TELLING = 12

const textOf = ({ title, aliases = [], keywords }: SearchEntry) => normaliseText(`${title} ${aliases.join(' ')} ${keywords}`)

/** Nothing to say when the question is just the name of the topic. */
export function echoOf(entries: SearchEntry[], question: string, href: string): Echo | null {
  const page = entries.find((entry) => entry.href === href)
  if (!page || !href.startsWith('/research/about/')) return null
  const words = normaliseText(question).split(' ').filter(Boolean)
  if (words.length < 2) return null
  const strain = /\bstrains?\b/.test(normaliseText(question)) ? { strain: true as const } : {}
  const title = normaliseText(page.title)
  const papers = entries.filter(({ kind }) => kind === 'Paper').map(textOf)
  const counted = tellingWords(words)
    .filter((word) => word.length > 4 && !mentions(title, word))
    .map((word) => ({ word, papers: papers.filter((text) => mentions(text, word)).length }))
    .filter((entry) => entry.papers > 0 && entry.papers <= TELLING)
    .sort((a, b) => a.papers - b.papers)
  return { href, question: question.trim(), ...counted[0], ...strain }
}

// Kept in memory only: what someone asks about their health belongs neither in an address nor in a log.
let last: Echo | null = null
export const remember = (echo: Echo | null): void => {
  last = echo
}
export const askedFor = (href: string): Echo | null => (last?.href === href ? last : null)
