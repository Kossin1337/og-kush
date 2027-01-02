import { parseFinding, subjectOf, TAG_LABEL } from '@/lib/paperFilters'
import type { Paper, Terpene } from '@/lib/types'

/* ---------- Authors, links and citations ---------- */

const ORGANISATION = /\b(program|group|institute|agency|collaboration|consortium|committee)\b/i

/** Names as recorded. "et al." is reported separately so nobody mistakes a short list for a complete one. */
export function authorNames(authors: Paper['authors']): { names: string[]; more: boolean } {
  const parts = (Array.isArray(authors) ? authors : (authors ?? '').split(',')).map((name) => name.trim())
  const isMore = (name: string) => /^et al\.?$/i.test(name)
  return { names: parts.filter((name) => name && !isMore(name)), more: parts.some(isMore) }
}

/** "Gertsch J" becomes "Gertsch"; organisations are shortened to their initials. */
function surname(name: string): string {
  if (ORGANISATION.test(name)) return name.replace(/[^A-Z]/g, '')
  return name.replace(/\s+[A-Z]{1,4}$/, '')
}

/** Short label for running text, such as "Spindle 2024". */
export function shortCite(paper: Paper): string {
  const [first] = authorNames(paper.authors).names
  const year = paper.year ?? 'undated'
  return first ? `${surname(first)} ${year}` : `Unnamed authors ${year}`
}

export const doiUrl = (doi: string) => `https://doi.org/${encodeURI(doi)}`
export const pubmedUrl = (pmid: string) => `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`

const endWithStop = (text: string) => (/[.?!]$/.test(text) ? text : `${text}.`)

/** A plain citation built only from recorded fields. Missing parts are left out, not guessed. */
export function citation(paper: Paper): string {
  const authors = Array.isArray(paper.authors) ? paper.authors.join(', ') : paper.authors
  const link = paper.doi ? doiUrl(paper.doi) : paper.pmid ? `PMID: ${paper.pmid}` : paper.url
  return [
    authors && endWithStop(authors),
    endWithStop(paper.title),
    paper.journal && endWithStop(paper.journal),
    paper.year && `${paper.year}.`,
    link,
  ]
    .filter(Boolean)
    .join(' ')
}

/** schema.org description of the paper, with only the fields we hold. Safe to place inside a script tag. */
export function paperJsonLd(paper: Paper): string {
  const { names } = authorNames(paper.authors)
  const sameAs = [paper.doi && doiUrl(paper.doi), paper.pmid && pubmedUrl(paper.pmid)].filter(Boolean)
  const identifier = [
    paper.doi && { '@type': 'PropertyValue', propertyID: 'DOI', value: paper.doi },
    paper.pmid && { '@type': 'PropertyValue', propertyID: 'PMID', value: paper.pmid },
  ].filter(Boolean)
  const data = {
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    headline: paper.title,
    ...(names.length > 0 && {
      author: names.map((name) => ({ '@type': ORGANISATION.test(name) ? 'Organization' : 'Person', name })),
    }),
    ...(paper.year && { datePublished: String(paper.year) }),
    ...(paper.journal && { isPartOf: { '@type': 'Periodical', name: paper.journal } }),
    ...(paper.url && { url: paper.url }),
    ...(sameAs.length > 0 && { sameAs }),
    ...(identifier.length > 0 && { identifier }),
  }
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

/* ---------- Links between papers ---------- */

export interface Mention {
  text: string
  /** Set when this piece of text names a paper in the library. */
  paperId?: string
}

const NAMES = new WeakMap<Paper[], Map<string, string | null>>()

/** Paper ids by short name, null when two papers share it. Built once per list, because every pair of papers asks. */
function namesOf(papers: Paper[]): Map<string, string | null> {
  const known = NAMES.get(papers)
  if (known) return known
  const byName = new Map<string, string | null>()
  for (const paper of papers) {
    const key = shortCite(paper)
    byName.set(key, byName.has(key) ? null : paper.id)
  }
  NAMES.set(papers, byName)
  return byName
}

/** Finds "Finlay 2020" style mentions. Names shared by two papers are left as plain text. */
export function splitMentions(text: string, papers: Paper[], ownId?: string): Mention[] {
  const byName = namesOf(papers)
  const parts: Mention[] = []
  let end = 0
  for (const match of text.matchAll(/\p{Lu}[\p{L}'’-]+ \d{4}\b/gu)) {
    const paperId = byName.get(match[0])
    if (!paperId || paperId === ownId) continue
    if (match.index > end) parts.push({ text: text.slice(end, match.index) })
    parts.push({ text: match[0], paperId })
    end = match.index + match[0].length
  }
  if (end < text.length) parts.push({ text: text.slice(end) })
  return parts
}

export interface RelatedPaper {
  paper: Paper
  reason: string
}

/** Our pages on a question, with the papers each one holds. */
export interface PaperGroup {
  name: string
  ids: string[]
}

/** Papers worth reading next, each with the reason it is listed. Direct mentions come first, then papers on the same question. */
export function relatedPapers(
  paper: Paper,
  papers: Paper[],
  terpenes: Terpene[],
  questions: PaperGroup[] = [],
  limit = 5,
): RelatedPaper[] {
  const asked = questions.filter(({ ids }) => ids.includes(paper.id))
  const mentioned = (from: Paper) =>
    new Set(splitMentions(`${from.finding} ${from.limitations ?? ''}`, papers, from.id).flatMap((m) => m.paperId ?? []))
  const own = mentioned(paper)
  const ownTags = parseFinding(paper.finding).tags
  const name = (id: string) => (terpenes.find((t) => t.id === id)?.name ?? id.replace(/-/g, ' ')).toLowerCase()

  return papers
    .filter((other) => other.id !== paper.id)
    .map((other) => {
      const claim = terpenes.find(({ evidence }) =>
        evidence.some(({ paperIds }) => paperIds.includes(paper.id) && paperIds.includes(other.id)),
      )
      const shared = other.terpenes.filter((id) => paper.terpenes.includes(id))
      const sharedQuestions = asked.filter(({ ids }) => ids.includes(other.id))
      const topics = (other.topics ?? []).filter((topic) => paper.topics?.includes(topic))
      const tags = parseFinding(other.finding).tags.filter((tag) => ownTags.includes(tag))
      const sameSubject = subjectOf(other) === subjectOf(paper)
      const reasons: [boolean, number, string][] = [
        [own.has(other.id), 100, 'Named in this entry'],
        [mentioned(other).has(paper.id), 90, 'Its entry names this paper'],
        [Boolean(claim), 40, `Cited for the same claim about ${name(claim?.id ?? '')}`],
        [sharedQuestions.length > 0, 25 + 5 * Math.min(sharedQuestions.length, 3), `Also on our page about ${sharedQuestions[0]?.name}`],
        [shared.length > 0, 8 * Math.min(shared.length, 3), `Also looks at ${shared.slice(0, 2).map(name).join(' and ')}`],
        [topics.length > 0, 6 * Math.min(topics.length, 3), 'Covers the same topic'],
        [tags.length > 0 && tags[0] !== 'null', 5, `Same kind of result: ${tags[0] ? TAG_LABEL[tags[0]].toLowerCase() : ''}`],
        [sameSubject && paper.terpenes.length === 0, 3, 'Same kind of study'],
      ]
      const hits = reasons.filter(([applies]) => applies)
      return {
        paper: other,
        score: hits.reduce((sum, [, weight]) => sum + weight, 0) + (hits.length > 0 && sameSubject ? 1 : 0),
        reason: hits[0]?.[2] ?? '',
      }
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || (b.paper.year ?? 0) - (a.paper.year ?? 0) || a.paper.id.localeCompare(b.paper.id))
    .slice(0, limit)
    .map(({ paper: other, reason }) => ({ paper: other, reason }))
}
