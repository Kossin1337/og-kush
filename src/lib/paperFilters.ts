import { type PaperResult, RESULT_LABEL, resultOf, RESULTS } from './paperResult'
import { tellingWords } from './stopWords'
import { type Substance, SUBSTANCES, substanceOf } from './paperSubstance'
import type { Certainty, EffectSize, EvidenceLevel, Paper, PaperOutcome } from './types'

/** `topics` is optional in the data. Everything here works without it. */
export type LibraryPaper = Paper

/* ---------- Finding prefixes ---------- */

export type FindingTag = 'null' | 'safety' | 'entourage'

export const TAG_LABEL: Record<FindingTag, string> = {
  null: 'No clear effect',
  safety: 'Safety finding',
  entourage: 'Supports entourage',
}

const PREFIX: [string, FindingTag][] = [
  ['NULL RESULT', 'null'],
  ['SUPPORTS ENTOURAGE', 'entourage'],
  ['SAFETY', 'safety'],
]

/** Splits markers such as "NULL RESULT." off the front of a finding. Only upper-case markers count. */
export function parseFinding(finding: string): { text: string; tags: FindingTag[] } {
  const tags: FindingTag[] = []
  let text = finding.trim()
  for (;;) {
    const match = PREFIX.find(([prefix]) => text.startsWith(prefix) && !/[A-Za-z0-9]/.test(text[prefix.length] ?? ''))
    if (!match) return { text, tags }
    if (!tags.includes(match[1])) tags.push(match[1])
    text = text.slice(match[0].length).replace(/^[\s.,:;/&+-]+/, '')
  }
}

/* ---------- Who was studied ---------- */

export type Subject = 'people' | 'reviews' | 'animals' | 'cells' | 'chemistry'

/** Closest to a person using it first. */
export const SUBJECTS: Subject[] = ['people', 'reviews', 'animals', 'cells', 'chemistry']

export const SUBJECT_LABEL: Record<Subject, string> = {
  people: 'People',
  reviews: 'Other reviews',
  animals: 'Animals',
  cells: 'Cells',
  chemistry: 'Chemistry',
}

export const SUBJECT_NOTE: Record<Subject, string> = {
  people: 'Trials and observations in people, plus reviews that collected human studies.',
  reviews: 'These summarise other papers, mostly lab and animal work. We do not count them as human evidence.',
  animals: 'Mostly mice and rats, often at doses far above ordinary use. A lead, not proof for people.',
  cells: 'Cells or receptors in a dish. This shows what could happen, not what does happen in a body.',
  chemistry: 'What labs measured in the plant or its vapour. This is chemistry, not effects.',
}

const SUBJECT_BY_LEVEL: Record<EvidenceLevel, Subject> = {
  rct: 'people',
  observational: 'people',
  uncontrolled: 'people',
  'reaction-test': 'people',
  'case-report': 'people',
  'systematic-review': 'reviews',
  review: 'reviews',
  animal: 'animals',
  'in-vitro': 'cells',
  chemistry: 'chemistry',
}

/** "Review" describes a method, not who was studied, so a review counts as human evidence only when the data says so. */
export const subjectOf = ({ evidenceLevel, reviewCovers }: Pick<Paper, 'evidenceLevel' | 'reviewCovers'>): Subject =>
  SUBJECT_BY_LEVEL[evidenceLevel] === 'reviews' && reviewCovers === 'people' ? 'people' : SUBJECT_BY_LEVEL[evidenceLevel]

/* ---------- Library entries ---------- */

export interface LibraryEntry {
  id: string
  title: string
  authors: string | null
  journal: string | null
  year: number | null
  level: EvidenceLevel
  subject: Subject
  terpenes: string[]
  topics: string[]
  tags: FindingTag[]
  result: PaperResult
  substance: Substance
  certainty?: Certainty
  effectSize?: EffectSize
  linkOnly?: boolean
  outcomes?: PaperOutcome[]
  finding: string
  /** The finding in plain words, for a list. */
  line: string
  limitations: string | null
  interests?: string
}

const authorText = (authors: Paper['authors']) => (Array.isArray(authors) ? authors.join(', ') : authors)

export function toLibraryEntry(paper: Paper): LibraryEntry {
  const { text, tags } = parseFinding(paper.finding)
  const subject = subjectOf(paper)
  return {
    id: paper.id,
    title: paper.title,
    authors: authorText(paper.authors),
    journal: paper.journal,
    year: paper.year,
    level: paper.evidenceLevel,
    subject,
    terpenes: paper.terpenes,
    topics: paper.topics ?? [],
    tags,
    result: resultOf(paper, tags, subject),
    substance: substanceOf(paper),
    certainty: paper.certainty,
    effectSize: paper.effectSize,
    linkOnly: paper.linkOnly,
    outcomes: paper.outcomes,
    finding: text,
    line: paper.plain ?? text,
    limitations: paper.limitations,
    interests: paper.interests,
  }
}

/* ---------- Filters and the URL ---------- */

export type Sort = 'question' | 'evidence' | 'found' | 'newest' | 'oldest' | 'title'

export const SORT_LABEL: Record<Sort, string> = {
  question: 'By question',
  evidence: 'Closest to people',
  found: 'What they found',
  newest: 'Newest first',
  oldest: 'Oldest first',
  title: 'Title, A to Z',
}

export interface PaperFilters {
  q: string
  who: Subject | ''
  /** What was tested: cannabis, a terpene alone, or both. */
  given: Substance | ''
  type: string
  terpene: string
  topic: string
  /** Published in this year or later. */
  since: number | null
  /** A paper matches when it reports any of these. */
  found: PaperResult[]
  sort: Sort
}

export const NO_FILTERS: PaperFilters = {
  q: '',
  who: '',
  given: '',
  type: '',
  terpene: '',
  topic: '',
  since: null,
  found: [],
  sort: 'question',
}

const oneOf = <T extends string>(value: string | null, allowed: readonly T[]): T | undefined =>
  allowed.find((item) => item === value)

export function parseFilters(params: Pick<URLSearchParams, 'get' | 'getAll'>): PaperFilters {
  const since = params.get('since') ?? ''
  const found = params.getAll('tag')
  return {
    q: params.get('q') ?? '',
    who: oneOf(params.get('who'), SUBJECTS) ?? '',
    given: oneOf(params.get('given'), SUBSTANCES) ?? '',
    type: params.get('type') ?? '',
    terpene: params.get('terpene') ?? '',
    topic: params.get('topic') ?? '',
    since: /^\d{4}$/.test(since) ? Number(since) : null,
    found: RESULTS.filter((result) => found.includes(result)),
    sort: oneOf(params.get('sort'), Object.keys(SORT_LABEL) as Sort[]) ?? NO_FILTERS.sort,
  }
}

/** Query string without the question mark. Defaults are left out, so links stay short. */
export function filtersToQuery(filters: PaperFilters): string {
  const params = new URLSearchParams()
  if (filters.q.trim()) params.set('q', filters.q)
  if (filters.who) params.set('who', filters.who)
  if (filters.given) params.set('given', filters.given)
  if (filters.type) params.set('type', filters.type)
  if (filters.terpene) params.set('terpene', filters.terpene)
  if (filters.topic) params.set('topic', filters.topic)
  if (filters.since) params.set('since', String(filters.since))
  for (const result of filters.found) params.append('tag', result)
  if (filters.sort !== NO_FILTERS.sort) params.set('sort', filters.sort)
  return params.toString()
}

const GREEK: Record<string, string> = { α: 'alpha', β: 'beta', γ: 'gamma', δ: 'delta', '∆': 'delta' }

/** Lower-cases, spells out Greek letters, drops accents and turns punctuation into single spaces. */
export const normaliseText = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[αβγδ∆]/g, (letter) => `${GREEK[letter]} `)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()

/** What someone typed. "MS" is the illness, unless it is the lab method GC-MS. */
export const queryText = (query: string): string => normaliseText(query).replace(/(?<!\b[gl]c )\bms\b/g, 'multiple sclerosis')

/** Words people use for the same thing. A search for one finds all of its group. */
const SAME: string[][] = [
  ['paranoia', 'paranoid'],
  ['anxiety', 'anxious', 'anxiogenic', 'anxiolytic'],
  ['depression', 'depressed', 'depressive', 'low mood'],
  ['epilepsy', 'epileptic', 'seizure', 'convulsive', 'dravet'],
  ['pregnancy', 'pregnant', 'prenatal'],
  ['nausea', 'nauseous', 'vomit', 'sickness', 'emesis', 'hyperemesis'],
  ['children', 'child', 'kids', 'kid', 'boys', 'paediatric', 'pediatric'],
  ['teenager', 'teenage', 'teen', 'adolescent', 'adolescence', 'youth'],
  ['sleep', 'insomnia', 'sleepless'],
  ['psychosis', 'psychotic', 'schizophrenia'],
  ['addiction', 'addicted', 'dependence', 'use disorder'],
  ['cancer', 'tumour', 'tumor', 'carcinogenic'],
  ['driving', 'driver', 'drive', 'crash'],
  ['memory', 'memories'],
  ['pain', 'painful', 'analgesic', 'analgesia', 'antinociception', 'antinociceptive'],
  ['inflammation', 'inflammatory', 'inflamed'],
  ['mouse', 'mice'],
  ['heart', 'cardiac', 'cardiovascular', 'coronary'],
  ['stomach', 'gastric'],
  ['sativex', 'nabiximols'],
  ['afib', 'atrial'],
  ['zoloft', 'sertraline'],
  ['lexapro', 'cipralex', 'escitalopram'],
  ['celexa', 'citalopram'],
  ['prozac', 'fluoxetine'],
  ['coumadin', 'warfarin'],
  ['dizziness', 'dizzy', 'spinning'],
  ['autism', 'autistic'],
  ['skunk', 'skunky'],
  ['smell', 'odor', 'odour', 'aroma', 'scent'],
]

/** Words that would otherwise find "driven" and the like. */
const WHOLE = new Set(['drive', 'child'])

/** "seizures" to "seizure", "drivers" to "driver", "vomiting" to "vomit". Short words stay as they are. */
function stemOf(word: string): string {
  for (const [ending, instead] of [['ies', 'y'], ['ing', ''], ['ed', ''], ['es', ''], ['s', '']] as const) {
    const stem = word.slice(0, -ending.length) + instead
    if (word.endsWith(ending) && !word.endsWith('ss') && stem.length >= 4) return stem
  }
  return word
}

/**
 * Everything a search word may stand for, itself first: its stem, and words that mean the same. Expects one word from
 * `normaliseText`. Use `mentions` to look them up in a text.
 */
export function searchTerms(word: string): string[] {
  const stem = stemOf(word)
  // An unfinished word counts once it is long enough to be meant: "paranoi", "seizu".
  const means = (known: string) => [word, word.replace(/s$/, '')].includes(known) || stemOf(known) === stem || (word.length >= 5 && known.startsWith(word))
  const same = SAME.filter((group) => group.some(means)).flat()
  return [...new Set([word, stem, ...same, ...same.map(stemOf)])]
}

/**
 * Whether a text that went through `normaliseText` mentions a search word, its stem or a word that means the same.
 * A word of five letters may sit inside another one. The rest must begin a word, and short ones must be the whole word, so
 * "kids" finds children but not kidneys.
 */
export function mentions(text: string, word: string): boolean {
  const padded = ` ${text} `
  return (
    padded.includes(` ${word}`) ||
    (word.length > 4 && text.includes(word)) ||
    searchTerms(word).some((term) =>
      term.length > 4 && !WHOLE.has(term) ? padded.includes(` ${term}`) : padded.includes(` ${term} `) || padded.includes(` ${term}s `),
    )
  )
}

/** Every word must appear somewhere in the entry. The last word may be unfinished, so parts of words match. */
export function matchesQuery(entry: LibraryEntry, query: string): boolean {
  const words = tellingWords(queryText(query).split(' ').filter(Boolean))
  if (words.length === 0) return true
  const text = normaliseText(
    [
      entry.title,
      entry.finding,
      entry.line,
      entry.limitations,
      entry.interests,
      entry.authors,
      entry.journal,
      entry.year,
      ...entry.terpenes,
      ...entry.topics,
      ...entry.tags.map((tag) => TAG_LABEL[tag]),
      RESULT_LABEL[entry.result],
    ].join(' '),
  )
  return words.every((word) => mentions(text, word))
}

export const matchesFilters = (entry: LibraryEntry, filters: PaperFilters): boolean =>
  (!filters.who || entry.subject === filters.who) &&
  (!filters.given || entry.substance === filters.given) &&
  (!filters.type || entry.level === filters.type) &&
  (!filters.terpene || entry.terpenes.includes(filters.terpene)) &&
  (!filters.topic || entry.topics.includes(filters.topic)) &&
  (!filters.since || (entry.year ?? 0) >= filters.since) &&
  (filters.found.length === 0 ||
    filters.found.some((result) => result === entry.result || entry.tags.some((tag) => tag === result))) &&
  matchesQuery(entry, filters.q)

/** Human trials and pooled trials lead inside a group; narrative reviews follow. */
const LEVEL_RANK: Record<EvidenceLevel, number> = {
  'systematic-review': 0,
  rct: 1,
  observational: 2,
  uncontrolled: 3,
  'reaction-test': 4,
  'case-report': 5,
  review: 6,
  animal: 7,
  'in-vitro': 8,
  chemistry: 9,
}

const newestFirst = (a: LibraryEntry, b: LibraryEntry) =>
  (b.year ?? 0) - (a.year ?? 0) || a.title.localeCompare(b.title)

export function sortEntries(entries: LibraryEntry[], sort: Sort): LibraryEntry[] {
  const compare: Record<Sort, (a: LibraryEntry, b: LibraryEntry) => number> = {
    question: (a, b) => compare.evidence(a, b),
    evidence: (a, b) =>
      SUBJECTS.indexOf(a.subject) - SUBJECTS.indexOf(b.subject) ||
      LEVEL_RANK[a.level] - LEVEL_RANK[b.level] ||
      newestFirst(a, b),
    found: (a, b) => RESULTS.indexOf(a.result) - RESULTS.indexOf(b.result) || compare.evidence(a, b),
    newest: newestFirst,
    // Papers without a year go last in both directions.
    oldest: (a, b) => (a.year ?? Infinity) - (b.year ?? Infinity) || a.title.localeCompare(b.title),
    title: (a, b) => a.title.localeCompare(b.title),
  }
  return [...entries].sort(compare[sort])
}

export interface EntryGroup {
  key: string
  heading: string
  subject?: Subject
  result?: PaperResult
  entries: LibraryEntry[]
}

/** A question papers are filed under. `href` leads to our answer, where we have written one. */
export interface Question {
  key: string
  /** The questions come in a few areas, each with its own heading. */
  area: string
  heading: string
  href?: string
  /** The first sentence of our answer. */
  answer?: string
  ids: string[]
}

/** One paper can answer several questions and then stands under each of them. */
export const groupByQuestion = (entries: LibraryEntry[], questions: Question[]): (EntryGroup & Pick<Question, 'area' | 'href'>)[] =>
  questions
    .map(({ ids, ...question }) => ({ ...question, entries: entries.filter(({ id }) => ids.includes(id)) }))
    .filter((group) => group.entries.length > 0)

const groupOf = ({ subject, result, year }: LibraryEntry, sort: Sort): Omit<EntryGroup, 'entries'> => {
  switch (sort) {
    // A filtered list is short and may cut across questions, so it stays in one order.
    case 'question':
    case 'evidence':
      return { key: subject, heading: SUBJECT_LABEL[subject], subject }
    case 'found':
      return { key: result, heading: RESULT_LABEL[result], result }
    case 'title':
      return { key: 'title', heading: 'All titles' }
    default:
      return year ? { key: String(year), heading: String(year) } : { key: 'none', heading: 'Year not recorded' }
  }
}

/** Groups already-sorted entries to match the sort: by who was studied, by result, by year, or not at all. */
export function groupEntries(entries: LibraryEntry[], sort: Sort): EntryGroup[] {
  const groups: EntryGroup[] = []
  for (const entry of entries) {
    const group = groupOf(entry, sort)
    const last = groups.at(-1)
    if (last?.key === group.key) last.entries.push(entry)
    else groups.push({ ...group, entries: [entry] })
  }
  return groups
}

const ACRONYMS: Record<string, string> = { thc: 'THC', cbd: 'CBD', cb1: 'CB1', cb2: 'CB2' }

/** "thc-anxiety" becomes "THC anxiety". */
export function topicLabel(topic: string): string {
  const words = topic.split(/[-\s]+/).map((word) => ACRONYMS[word.toLowerCase()] ?? word)
  const text = words.join(' ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}
