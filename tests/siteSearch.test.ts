import { describe, expect, it } from 'vitest'
import { searchSite, type SearchEntry } from '@/lib/siteSearch'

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
    expect(titles('spindle kush')).toEqual([])
  })
  it('returns nothing for an empty query', () => {
    expect(titles('  ')).toEqual([])
  })
})
