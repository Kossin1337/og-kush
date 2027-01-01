import { describe, expect, it } from 'vitest'
import { authorNames, citation, paperJsonLd, relatedPapers, shortCite, splitMentions } from '@/components/research/paperInfo'
import { papers, terpenes } from '@/lib/data'
import {
  filtersToQuery,
  groupEntries,
  type LibraryEntry,
  matchesFilters,
  matchesQuery,
  mentions,
  NO_FILTERS,
  parseFilters,
  parseFinding,
  searchTerms,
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
  it('counts a review as human evidence only when the data says it covers people', () => {
    const review = (reviewCovers?: Paper['reviewCovers']) => subjectOf({ evidenceLevel: 'systematic-review', reviewCovers })
    expect(review('people')).toBe('people')
    expect([review('mixed'), review('animals-and-cells'), review(null), review()]).toEqual(Array(4).fill('reviews'))
  })
  it('does not let the field turn an animal study into human evidence', () => {
    expect(subjectOf({ evidenceLevel: 'animal', reviewCovers: 'people' })).toBe('animals')
  })
})

describe('filters in the URL', () => {
  it('survive a round trip', () => {
    const filters = {
      q: 'α-pinene & sleep',
      who: 'people' as const,
      given: 'terpene' as const,
      type: 'rct',
      terpene: 'alpha-pinene',
      topic: 'sleep',
      since: 2015,
      found: ['safety' as const, 'null' as const],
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
    expect(matchesFilters(nullTrial, { ...NO_FILTERS, found: ['null', 'safety'] })).toBe(true)
    expect(matchesFilters(nullTrial, { ...NO_FILTERS, found: ['null'], who: 'animals' })).toBe(false)
  })
  it('tells cannabis from a terpene alone', () => {
    const given = (given: 'cannabis' | 'terpene') => papers.map(toLibraryEntry).filter((item) => matchesFilters(item, { ...NO_FILTERS, given })).map(({ id }) => id)
    expect(given('terpene')).toContain('wang-2017-borneol-analgesia')
    expect(given('cannabis')).not.toContain('wang-2017-borneol-analgesia')
    expect(given('cannabis')).toContain('wang-2021-chronic-pain')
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
    const headings = (sort: 'evidence' | 'found' | 'newest' | 'title') =>
      groupEntries(sortEntries(list, sort), sort).map(({ heading }) => heading)
    expect(headings('evidence')).toEqual(['People', 'Cells'])
    expect(headings('found')).toEqual(['Found an effect'])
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

describe('searching with everyday words', () => {
  const library = papers.map(toLibraryEntry)
  const found = (query: string) => library.filter((item) => matchesQuery(item, query)).map(({ id }) => id).sort()

  it.each([
    ['paranoia', 'paranoid', 'spindle-2024-limonene-thc'],
    ['seizures', 'epilepsy', 'devinsky-2017-dravet'],
    ['pregnant', 'pregnancy', 'lo-2025-pregnancy'],
    ['vomiting', 'nausea', 'grimison-2024-cinv'],
    ['kids', 'children', 'devinsky-2017-dravet'],
    ['teens', 'adolescence', 'gobbi-2019-adolescent'],
    ['mouse', 'mice', 'ito-2013-terpinolene'],
  ])('%s finds what %s finds', (one, other, id) => {
    expect(found(one)).toContain(id)
    expect(found(one)).toEqual(found(other))
  })
  it('knows an unfinished word', () => {
    expect(found('paranoi')).toContain('spindle-2024-limonene-thc')
  })
  it('does not match short words inside others, or drift to other subjects', () => {
    expect(searchTerms('rats')).toEqual(['rats'])
    expect(searchTerms('kids')).not.toContain('kidney')
    expect(mentions('kidney tumours in rats', 'kids')).toBe(false)
    expect(mentions('the effect was driven by dose', 'driving')).toBe(false)
    expect(searchTerms('myrcene')).toEqual(['myrcene'])
  })
  it('still needs every word', () => {
    expect(found('paranoia rats')).toEqual([])
  })
})
