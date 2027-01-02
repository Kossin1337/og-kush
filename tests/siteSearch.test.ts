import { describe, expect, it } from 'vitest'
import { editDistance } from '@/lib/search'
import { admission, groupHits, searchSite, type SearchEntry } from '@/lib/siteSearch'

const entry = (kind: SearchEntry['kind'], title: string, keywords = ''): SearchEntry => ({ kind, title, keywords, href: title })
const entries = [
  entry('Paper', 'Limonene and THC anxiety', 'Spindle 2024'),
  entry('Terpene', 'Limonene', 'citrus lemon'),
  entry('Strain', 'Lemon Haze'),
  entry('Strain', 'OG Kush', 'Premium OG Kush'),
]
const titles = (query: string) => searchSite(entries, query).map(({ title }) => title)

describe('searchSite', () => {
  it('puts an exact title first', () => {
    expect(titles('limonene')).toEqual(['Limonene', 'Limonene and THC anxiety'])
  })
  it('prefers title matches over keyword matches', () => {
    expect(titles('lemon')).toEqual(['Lemon Haze', 'Limonene'])
  })
  it('needs every word, in any order, and ignores spacing', () => {
    expect(titles('2024 spindle')).toEqual(['Limonene and THC anxiety'])
    expect(titles('ogkush')).toEqual(['OG Kush'])
    // Nothing has both words, so what has one of them is better than nothing.
    expect(titles('spindle kush')).toEqual(['OG Kush', 'Limonene and THC anxiety'])
  })
  it('finds words in longer texts only where they begin, and puts papers last', () => {
    const all = [entry('Paper', 'Sleep trial', 'indicate lavender'), entry('Terpene', 'Linalool', 'floral lavender')]
    expect(searchSite(all, 'lavender').map(({ title }) => title)).toEqual(['Linalool', 'Sleep trial'])
    expect(searchSite(all, 'ica')).toEqual([])
  })
  it('prefers the terpene that smells of it most', () => {
    const all = [entry('Terpene', 'Farnesene', 'woody citrus'), entry('Terpene', 'Limonene', 'citrus orange')]
    expect(searchSite(all, 'citrus').map(({ title }) => title)).toEqual(['Limonene', 'Farnesene'])
  })
  it('listens to a question, and settles for one of its words when it must', () => {
    const all = [entry('Page', 'Cannabis and sleep', 'research'), entry('Paper', 'CBD trial', 'cbd insomnia'), entry('Strain', 'OG Kush')]
    const found = (query: string) => searchSite(all, query).map(({ title }) => title)
    expect(found('does weed help sleep')).toEqual(['Cannabis and sleep', 'CBD trial'])
    expect(found('CBD oil')).toEqual(['CBD trial'])
    expect(found('wobbly')).toEqual([])
  })
  it('does not take a word of a question for a strain', () => {
    const all = [entry('Strain', 'Miami White Kush'), entry('Strain', 'Dogwalker OG'), entry('Strain', 'Chemdog')]
    const found = (query: string) => searchSite(all, query).map(({ title }) => title)
    expect(found('why do joints hit harder')).toEqual([])
    expect(found('can my dog eat weed')).toEqual(['Cannabis and dogs and cats'])
    expect(found('chem dog')).toEqual(['Chemdog'])
    expect(admission('chem dog', searchSite(all, 'chem dog'))).toBeUndefined()
    expect(admission('can my dog eat weed', [])?.text).toMatch(/call a vet/)
  })
  it('returns nothing for an empty query', () => {
    expect(titles('  ')).toEqual([])
  })
  it('forgives spelling slips, but only when nothing matches as typed', () => {
    expect(titles('limonine')).toEqual(['Limonene', 'Limonene and THC anxiety'])
    expect(titles('og kosh')).toEqual(['OG Kush'])
    expect(titles('zzzz')).toEqual([])
  })
  it('says which other name matched', () => {
    const cookies = { ...entry('Strain', 'Girl Scout Cookies'), aliases: ['GSC', 'Cookies'] }
    expect(searchSite([cookies], 'gsc')[0]?.knownAs).toBe('GSC')
    expect(searchSite([cookies], 'girl')[0]?.knownAs).toBeUndefined()
  })
  it('groups by kind, best match first, and counts all of them', () => {
    expect(groupHits(searchSite(entries, 'limonene')).map(({ kind, total }) => [kind, total])).toEqual([
      ['Terpene', 1],
      ['Paper', 1],
    ])
  })
})

describe('editDistance', () => {
  it('counts changed, added, dropped and swapped letters', () => {
    expect(['limonine', 'limonee', 'limonenee', 'limnoene', 'limonene'].map((word) => editDistance(word, 'limonene'))).toEqual([1, 1, 1, 1, 0])
  })
})
