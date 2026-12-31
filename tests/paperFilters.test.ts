import { describe, expect, it } from 'vitest'
import { authorNames, citation, paperJsonLd, relatedPapers, shortCite, splitMentions } from '@/components/research/paperInfo'
import { papers, terpenes } from '@/lib/data'
import {
  filtersToQuery,
  groupEntries,
  type LibraryEntry,
  matchesFilters,
  matchesQuery,
  NO_FILTERS,
  parseFilters,
  parseFinding,
  REVIEW_COLLECTED_HUMAN_STUDIES,
  sortEntries,
  subjectOf,
  toLibraryEntry,
  topicLabel,
} from '@/lib/paperFilters'
import type { Paper } from '@/lib/types'

const paper = (extra: Partial<Paper>): Paper => ({
  id: 'doe-2020-x',
  title: 'A title',
  authors: 'Doe J, Roe R',
  year: 2020,
  journal: 'A Journal',
  doi: null,
  pmid: null,
  url: 'https://example.org/x',
  evidenceLevel: 'animal',
  terpenes: [],
  finding: 'Something happened.',
  limitations: null,
  verification: 'search-snippet',
  ...extra,
})
const entry = (extra: Partial<Paper>): LibraryEntry => toLibraryEntry(paper(extra))

describe('parseFinding', () => {
  it('turns prefixes into tags and removes them', () => {
    expect(parseFinding('NULL RESULT. No change.')).toEqual({ text: 'No change.', tags: ['null'] })
    expect(parseFinding('SAFETY: Tumours in rats.')).toEqual({ text: 'Tumours in rats.', tags: ['safety'] })
    expect(parseFinding('NULL RESULT, SAFETY. Both.')).toEqual({ text: 'Both.', tags: ['null', 'safety'] })
  })
  it('leaves ordinary sentences alone', () => {
    for (const text of ['Safety was not studied.', 'SAFETYNET was the trial name.', 'In mice, nothing changed.']) {
      expect(parseFinding(text)).toEqual({ text, tags: [] })
    }
  })
  it('never leaves a raw prefix in the library', () => {
    const left = papers.filter(({ finding }) => /NULL RESULT|SUPPORTS ENTOURAGE|SAFETY/.test(parseFinding(finding).text))
    expect(left.map(({ id }) => id)).toEqual([])
  })
})

describe('subjectOf', () => {
  it('does not count a review as human evidence unless it was sorted that way', () => {
    expect(subjectOf({ id: 'new-review', evidenceLevel: 'systematic-review' })).toBe('reviews')
    expect(subjectOf({ id: 'donzelli-2026-entourage-sr', evidenceLevel: 'systematic-review' })).toBe('reviews')
    expect(subjectOf({ id: 'dold-2023-silexan-meta', evidenceLevel: 'systematic-review' })).toBe('people')
  })
  it('has every review in the library sorted (add new ones to REVIEW_COLLECTED_HUMAN_STUDIES)', () => {
    const reviews = papers.filter(({ evidenceLevel }) => /review/.test(evidenceLevel)).map(({ id }) => id)
    expect(reviews.filter((id) => !(id in REVIEW_COLLECTED_HUMAN_STUDIES))).toEqual([])
  })
  it('only sorts papers that are reviews', () => {
    const levels = new Map(papers.map(({ id, evidenceLevel }) => [id, evidenceLevel]))
    const wrong = Object.keys(REVIEW_COLLECTED_HUMAN_STUDIES).filter((id) => !/review/.test(levels.get(id) ?? ''))
    expect(wrong).toEqual([])
  })
})

describe('filters in the URL', () => {
  it('survive a round trip', () => {
    const filters = {
      q: 'α-pinene & sleep',
      who: 'people' as const,
      type: 'rct',
      terpene: 'alpha-pinene',
      topic: 'sleep',
      since: 2015,
      tags: ['null' as const, 'safety' as const],
      sort: 'newest' as const,
    }
    expect(parseFilters(new URLSearchParams(filtersToQuery(filters)))).toEqual(filters)
  })
  it('leave defaults out and ignore nonsense', () => {
    expect(filtersToQuery(NO_FILTERS)).toBe('')
    expect(parseFilters(new URLSearchParams('who=martians&since=soon&tag=great&sort=best'))).toEqual(NO_FILTERS)
  })
})

describe('matching', () => {
  it('finds Greek letters, accents and unfinished words', () => {
    const pinene = entry({ title: 'α-Pinene in mice', authors: 'Möller HJ' })
    expect(matchesQuery(pinene, 'alpha pin')).toBe(true)
    expect(matchesQuery(pinene, 'MOLLER')).toBe(true)
    expect(matchesQuery(pinene, 'pinene cats')).toBe(false)
  })
  it('treats tags as alternatives and other filters as requirements', () => {
    const nullTrial = entry({ evidenceLevel: 'rct', finding: 'NULL RESULT. None.' })
    expect(matchesFilters(nullTrial, { ...NO_FILTERS, tags: ['null', 'safety'] })).toBe(true)
    expect(matchesFilters(nullTrial, { ...NO_FILTERS, tags: ['null'], who: 'animals' })).toBe(false)
  })
  it('works without topics, and with them', () => {
    expect(matchesFilters(entry({}), { ...NO_FILTERS, topic: 'sleep' })).toBe(false)
    expect(matchesFilters(entry({ topics: ['sleep'] }), { ...NO_FILTERS, topic: 'sleep' })).toBe(true)
  })
  it('leaves papers without a year out of a year filter', () => {
    expect(matchesFilters(entry({ year: null }), { ...NO_FILTERS, since: 2000 })).toBe(false)
  })
  it('labels topics', () => {
    expect(topicLabel('thc-anxiety')).toBe('THC anxiety')
    expect(topicLabel('sleep')).toBe('Sleep')
  })
})

describe('sorting and grouping', () => {
  const list = [
    entry({ id: 'a', evidenceLevel: 'in-vitro', year: 2024, title: 'B' }),
    entry({ id: 'b', evidenceLevel: 'rct', year: 2010, title: 'C' }),
    entry({ id: 'c', evidenceLevel: 'rct', year: null, title: 'A' }),
  ]
  const ids = (entries: LibraryEntry[]) => entries.map(({ id }) => id)
  it('puts people first by default and undated papers last', () => {
    expect(ids(sortEntries(list, 'evidence'))).toEqual(['b', 'c', 'a'])
    expect(ids(sortEntries(list, 'newest'))).toEqual(['a', 'b', 'c'])
    expect(ids(sortEntries(list, 'oldest'))).toEqual(['b', 'a', 'c'])
    expect(ids(sortEntries(list, 'title'))).toEqual(['c', 'a', 'b'])
  })
  it('groups to match the sort', () => {
    const headings = (sort: 'evidence' | 'newest' | 'title') =>
      groupEntries(sortEntries(list, sort), sort).map(({ heading }) => heading)
    expect(headings('evidence')).toEqual(['People', 'Cells'])
    expect(headings('newest')).toEqual(['2024', '2010', 'Year not recorded'])
    expect(headings('title')).toEqual(['All titles'])
  })
})

describe('citations', () => {
  it('names papers briefly', () => {
    expect(shortCite(paper({ authors: 'Meehan-Atrash J, Luo W' }))).toBe('Meehan-Atrash 2020')
    expect(shortCite(paper({ authors: 'Gurgel do Vale, Couto Furtado' }))).toBe('Gurgel do Vale 2020')
    expect(shortCite(paper({ authors: 'National Toxicology Program' }))).toBe('NTP 2020')
    expect(shortCite(paper({ authors: null }))).toBe('Unnamed authors 2020')
  })
  it('separates "et al." from real names', () => {
    expect(authorNames('Spindle TR, et al.')).toEqual({ names: ['Spindle TR'], more: true })
  })
  it('uses only recorded fields', () => {
    expect(citation(paper({ doi: '10.1/x' }))).toBe('Doe J, Roe R. A title. A Journal. 2020. https://doi.org/10.1/x')
    expect(citation(paper({ authors: null, journal: null, year: null, url: null, title: 'Why?' }))).toBe('Why?')
  })
  it('writes JSON-LD with only known fields, and safely', () => {
    const data = JSON.parse(paperJsonLd(paper({ authors: null, journal: null, title: 'A </script> title' })))
    expect(Object.keys(data).sort()).toEqual(['@context', '@type', 'datePublished', 'headline', 'url'])
    expect(paperJsonLd(paper({ title: '</script>' }))).not.toContain('</script>')
  })
})

describe('links between papers', () => {
  const a = paper({ id: 'doe-2020-a', limitations: 'Conflicts with Finlay 2021 and Smith 1999.' })
  const b = paper({ id: 'finlay-2021-b', authors: 'Finlay DB', year: 2021 })
  it('links names that are in the library and leaves the rest as text', () => {
    expect(splitMentions(a.limitations ?? '', [a, b], a.id)).toEqual([
      { text: 'Conflicts with ' },
      { text: 'Finlay 2021', paperId: 'finlay-2021-b' },
      { text: ' and Smith 1999.' },
    ])
  })
  it('does not guess when two papers share a name and year', () => {
    const twin = paper({ id: 'finlay-2021-c', authors: 'Finlay DB', year: 2021 })
    expect(splitMentions('See Finlay 2021.', [a, b, twin])).toEqual([{ text: 'See Finlay 2021.' }])
  })
  it('lists papers named in the entry first, with a reason', () => {
    expect(relatedPapers(a, [a, b], [])[0]).toEqual({ paper: b, reason: 'Named in this entry' })
    expect(relatedPapers(b, [a, b], [])[0]?.reason).toBe('Its entry names this paper')
  })
  it('gives nearly every paper something to read next', () => {
    const lonely = papers.filter((item) => relatedPapers(item, papers, terpenes).length === 0)
    expect(lonely.length).toBeLessThan(papers.length * 0.05)
  })
})
