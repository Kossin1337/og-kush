import type { EvidenceLevel, Paper } from './types'

/** `topics` is optional in the data. Everything here works without it. */
export type LibraryPaper = Paper

/* ---------- Finding prefixes ---------- */

export type FindingTag = 'null' | 'safety' | 'entourage'

export const TAG_LABEL: Record<FindingTag, string> = {
  null: 'No effect found',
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
  chemistry: 'Measures of what is in the plant or its vapour. Nobody was given anything.',
}

/**
 * "Review" describes a method, not who was studied, so each review is sorted by hand from its entry in
 * data/papers.json: true when it collected studies in people. A review missing from this list is treated as
 * not human evidence, and a test asks for it to be added.
 */
export const REVIEW_COLLECTED_HUMAN_STUDIES: Readonly<Record<string, boolean>> = {
  'aminilari-2022-sleep': true,
  'asbridge-2012-collision': true,
  'ates-2026-cochrane-neuropathic': true,
  'cogan-2026-entourage-clinical': true,
  'dold-2023-silexan-meta': true,
  'donelli-2019-lavender-meta': true,
  'filippini-2022-cochrane-ms': true,
  'gobbi-2019-adolescent': true,
  'han-2024-cbd-anxiety': true,
  'hindley-2020-thc-symptoms': true,
  'leung-2020-cud': true,
  'lo-2025-pregnancy': true,
  'mccartney-2021-impairment': true,
  'nachnani-2024-interactions': true,
  'petrilli-2022-potency': true,
  'smith-2015-cochrane-cinv': true,
  'solmi-2023-umbrella': true,
  'sorensen-2017-chs': true,
  'storck-2025-cardiovascular': true,
  'wang-2021-chronic-pain': true,
  'wilson-2026-mental-health': true,
  'andre-2024-entourage-review': false,
  'dalavaye-2024-humulene-review': false,
  'donzelli-2026-entourage-sr': false,
  'eddin-2022-bisabolol-review': false,
  'russo-2011-taming-thc': false,
  'surendran-2021-myrcene-review': false,
}

const SUBJECT_BY_LEVEL: Record<EvidenceLevel, Subject> = {
  rct: 'people',
  observational: 'people',
  'systematic-review': 'reviews',
  review: 'reviews',
  animal: 'animals',
  'in-vitro': 'cells',
  chemistry: 'chemistry',
}

export const subjectOf = ({ id, evidenceLevel }: Pick<Paper, 'id' | 'evidenceLevel'>): Subject =>
  REVIEW_COLLECTED_HUMAN_STUDIES[id] ? 'people' : SUBJECT_BY_LEVEL[evidenceLevel]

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
  finding: string
  limitations: string | null
}

const authorText = (authors: Paper['authors']) => (Array.isArray(authors) ? authors.join(', ') : authors)

export function toLibraryEntry(paper: Paper): LibraryEntry {
  const { text, tags } = parseFinding(paper.finding)
  return {
    id: paper.id,
    title: paper.title,
    authors: authorText(paper.authors),
    journal: paper.journal,
    year: paper.year,
    level: paper.evidenceLevel,
    subject: subjectOf(paper),
    terpenes: paper.terpenes,
    topics: paper.topics ?? [],
    tags,
    finding: text,
    limitations: paper.limitations,
  }
}

/* ---------- Filters and the URL ---------- */

export type Sort = 'evidence' | 'newest' | 'oldest' | 'title'

export const SORT_LABEL: Record<Sort, string> = {
  evidence: 'Closest to people',
  newest: 'Newest first',
  oldest: 'Oldest first',
  title: 'Title, A to Z',
}

export interface PaperFilters {
  q: string
  who: Subject | ''
  type: string
  terpene: string
  topic: string
  /** Published in this year or later. */
  since: number | null
  /** A paper matches when it has any of these. */
  tags: FindingTag[]
  sort: Sort
}

export const NO_FILTERS: PaperFilters = {
  q: '',
  who: '',
  type: '',
  terpene: '',
  topic: '',
  since: null,
  tags: [],
  sort: 'evidence',
}

const oneOf = <T extends string>(value: string | null, allowed: readonly T[]): T | undefined =>
  allowed.find((item) => item === value)

export function parseFilters(params: Pick<URLSearchParams, 'get' | 'getAll'>): PaperFilters {
  const since = params.get('since') ?? ''
  const tags = params.getAll('tag')
  return {
    q: params.get('q') ?? '',
    who: oneOf(params.get('who'), SUBJECTS) ?? '',
    type: params.get('type') ?? '',
    terpene: params.get('terpene') ?? '',
    topic: params.get('topic') ?? '',
    since: /^\d{4}$/.test(since) ? Number(since) : null,
    tags: (Object.keys(TAG_LABEL) as FindingTag[]).filter((tag) => tags.includes(tag)),
    sort: oneOf(params.get('sort'), Object.keys(SORT_LABEL) as Sort[]) ?? 'evidence',
  }
}

/** Query string without the question mark. Defaults are left out, so links stay short. */
export function filtersToQuery(filters: PaperFilters): string {
  const params = new URLSearchParams()
  if (filters.q.trim()) params.set('q', filters.q)
  if (filters.who) params.set('who', filters.who)
  if (filters.type) params.set('type', filters.type)
  if (filters.terpene) params.set('terpene', filters.terpene)
  if (filters.topic) params.set('topic', filters.topic)
  if (filters.since) params.set('since', String(filters.since))
  for (const tag of filters.tags) params.append('tag', tag)
  if (filters.sort !== 'evidence') params.set('sort', filters.sort)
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

/** Every word must appear somewhere in the entry. The last word may be unfinished, so parts of words match. */
export function matchesQuery(entry: LibraryEntry, query: string): boolean {
  const words = normaliseText(query).split(' ').filter(Boolean)
  if (words.length === 0) return true
  const text = normaliseText(
    [
      entry.title,
      entry.finding,
      entry.limitations,
      entry.authors,
      entry.journal,
      entry.year,
      ...entry.terpenes,
      ...entry.topics,
      ...entry.tags.map((tag) => TAG_LABEL[tag]),
    ].join(' '),
  )
  return words.every((word) => text.includes(word))
}

export const matchesFilters = (entry: LibraryEntry, filters: PaperFilters): boolean =>
  (!filters.who || entry.subject === filters.who) &&
  (!filters.type || entry.level === filters.type) &&
  (!filters.terpene || entry.terpenes.includes(filters.terpene)) &&
  (!filters.topic || entry.topics.includes(filters.topic)) &&
  (!filters.since || (entry.year ?? 0) >= filters.since) &&
  (filters.tags.length === 0 || filters.tags.some((tag) => entry.tags.includes(tag))) &&
  matchesQuery(entry, filters.q)

/** Human trials and pooled trials lead inside a group; narrative reviews follow. */
const LEVEL_RANK: Record<EvidenceLevel, number> = {
  'systematic-review': 0,
  rct: 1,
  observational: 2,
  review: 3,
  animal: 4,
  'in-vitro': 5,
  chemistry: 6,
}

const newestFirst = (a: LibraryEntry, b: LibraryEntry) =>
  (b.year ?? 0) - (a.year ?? 0) || a.title.localeCompare(b.title)

export function sortEntries(entries: LibraryEntry[], sort: Sort): LibraryEntry[] {
  const compare: Record<Sort, (a: LibraryEntry, b: LibraryEntry) => number> = {
    evidence: (a, b) =>
      SUBJECTS.indexOf(a.subject) - SUBJECTS.indexOf(b.subject) ||
      LEVEL_RANK[a.level] - LEVEL_RANK[b.level] ||
      newestFirst(a, b),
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
  entries: LibraryEntry[]
}

/** Groups already-sorted entries by who was studied, by year, or not at all, to match the sort. */
export function groupEntries(entries: LibraryEntry[], sort: Sort): EntryGroup[] {
  const groups: EntryGroup[] = []
  for (const entry of entries) {
    const key =
      sort === 'evidence' ? entry.subject : sort === 'title' ? 'title' : entry.year ? String(entry.year) : 'none'
    const last = groups.at(-1)
    if (last?.key === key) {
      last.entries.push(entry)
      continue
    }
    const heading =
      sort === 'evidence'
        ? SUBJECT_LABEL[entry.subject]
        : key === 'title'
          ? 'All titles'
          : key === 'none'
            ? 'Year not recorded'
            : key
    groups.push({ key, heading, subject: sort === 'evidence' ? entry.subject : undefined, entries: [entry] })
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
