import { mentions, normaliseText } from './paperFilters'
import { gapIn } from './gaps'
import { topicsAsked } from './questions'
import type { SearchEntry } from './siteSearch'
import { tellingWords } from './stopWords'

/** What a topic page says to someone who came with a question of their own. */
export interface Echo {
  href: string
  question: string
  /** What exactly they asked about within the topic, such as migraine on the page about pain, and how many papers mention it. */
  word?: string
  papers?: number
  /** What we have to admit: we hold nothing on exactly that. */
  gap?: string
  /** They asked for a strain. */
  strain?: true
}

const textOf = ({ title, aliases = [], keywords }: SearchEntry) => normaliseText(`${title} ${aliases.join(' ')} ${keywords}`)

/** Pages that repeat the question, and with it what we have to admit about it. */
export const repeats = (href: string): boolean => href.startsWith('/research/about/')

/** Nothing to say when the question is just the name of the topic. */
export function echoOf(entries: SearchEntry[], question: string, href: string): Echo | null {
  const page = entries.find((entry) => entry.href === href)
  if (!page || !repeats(href)) return null
  const words = normaliseText(question).split(' ').filter(Boolean)
  const strain = /\bstrains?\b/.test(normaliseText(question)) ? { strain: true as const } : {}
  const slug = href.replace('/research/about/', '')
  const gap = gapIn(question)?.text
  if (gap) return { href, question: question.trim(), gap }
  if (words.length < 2) return null
  const title = normaliseText(page.title)
  const papers = entries.filter(({ kind }) => kind === 'Paper').map(textOf)
  const counted = tellingWords(words)
    .filter((word) => !mentions(title, word) && topicsAsked(word).includes(slug))
    .map((word) => ({ word, papers: papers.filter((text) => mentions(text, word)).length }))
    .filter((entry) => entry.papers > 0)
    .sort((a, b) => a.papers - b.papers)
  return { href, question: question.trim(), ...counted[0], ...strain }
}

// Kept in memory only: what someone asks about their health belongs neither in an address nor in a log.
let last: Echo | null = null
export const remember = (echo: Echo | null): void => {
  last = echo
}
export const askedFor = (href: string): Echo | null => (last?.href === href ? last : null)
