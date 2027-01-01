import timeline from '@data/timeline.json'
import { describe, expect, it } from 'vitest'
import { checkOf, checkText, countClaims, countExcerpts, splitSources } from '@/components/history/check'
import { lineage } from '@/lib/data'
import type { Source } from '@/lib/types'
import { crowds, firstYear, STRETCHES, stretchOf, timeLine, splitSteps, yearSteps } from '@/lib/years'

describe('the years on the map', () => {
  it('takes the earliest year a source gives', () => {
    expect(firstYear('1992-1996')).toBe(1992)
    expect(firstYear('1970s')).toBe(1970)
    expect(firstYear('by 2016')).toBe(2016)
    expect(firstYear('seed version after 2008')).toBe(2008)
    expect(firstYear(null)).toBeNull()
  })

  it('goes forward in time, undated strains last, and loses nobody', () => {
    const steps = yearSteps(lineage.nodes)
    const years = steps.flatMap(({ year }) => year ?? [])
    expect(years).toEqual([...new Set(years)].sort((a, b) => a - b))
    expect(steps.findIndex(({ year }) => year === null)).toBe(steps.length - 1)
    expect(steps.flatMap(({ ids }) => ids).sort()).toEqual(lineage.nodes.map(({ id }) => id).sort())
  })
})

describe('the time line', () => {
  const steps = yearSteps(lineage.nodes.filter(({ origin }) => origin?.lat != null))
  it('puts every year in its era, in order, and gives no era an empty stretch', () => {
    expect([1500, 1960, 1984, 1990, 2007, 2012, null].map(stretchOf)).toEqual([0, 1, 2, 3, 4, 5, 6])
    const at = timeLine(steps)
    expect(at).toEqual(at.toSorted((a, b) => a - b))
    expect(new Set(at).size).toBe(steps.length)
    expect(new Set(at.map(Math.floor)).size).toBe(STRETCHES.length)
  })
  it('finds the places where many strains began', () => {
    expect(crowds([{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 8, y: 0 }, { id: 'c', x: 16, y: 0 }, { id: 'far', x: 90, y: 0 }], 10)).toEqual([['a', 'b', 'c']])
  })
})

describe('how well a claim was checked', () => {
  const source = (verification: 'full-text' | 'abstract' | 'search-snippet') => ({ verification })

  it('goes by the best source', () => {
    expect(checkOf([source('search-snippet'), source('full-text')])).toBe('opened')
    expect(checkOf([source('search-snippet'), source('abstract')])).toBe('abstract')
    expect(checkOf([source('search-snippet')])).toBe('excerpt')
    expect(checkOf([])).toBeNull()
  })

  it('counts the opened sources and never rounds up', () => {
    expect(checkText([source('full-text')])).toBe('Source opened')
    expect(checkText([source('full-text'), source('full-text')])).toBe('2 sources opened')
    expect(checkText([source('full-text'), source('search-snippet'), source('abstract')])).toBe('Source opened')
    expect(checkText([source('search-snippet'), source('search-snippet')])).toBe('Seen only in search excerpts')
  })

  it('lists every source, and calls excerpts extra only beside an opened one', () => {
    const [opened, excerpt] = [source('full-text'), source('search-snippet')]
    expect(splitSources([excerpt, opened])).toEqual({ proof: [opened], further: [excerpt], read: [] })
    expect(splitSources([excerpt, excerpt])).toEqual({ proof: [excerpt, excerpt], further: [], read: [] })
  })

  it('never counts a page that we read but that does not say it', () => {
    const [aside, excerpt] = [{ ...source('full-text'), states: false }, source('search-snippet')]
    expect(checkOf([aside, excerpt])).toBe('excerpt')
    expect(checkText([aside, source('full-text')])).toBe('Source opened')
    expect(splitSources([aside, excerpt])).toEqual({ proof: [excerpt], further: [], read: [aside] })
    expect(countClaims([{ sources: [aside, excerpt] }])).toMatchObject({ opened: 0, excerpt: 1 })
  })

  it('has a source for every claim that says it', () => {
    const claims = [...lineage.nodes, ...lineage.edges, ...(timeline as unknown as { sources: Source[] }[])]
    expect(claims.filter(({ sources }) => checkOf(sources) === null)).toEqual([])
  })

  it('tells extra reading from excerpts that carry a claim alone', () => {
    const page = (url: string, verification: 'full-text' | 'search-snippet') => ({ url, verification })
    const claims = [{ sources: [page('a', 'full-text'), page('b', 'search-snippet'), page('c', 'search-snippet')] }, { sources: [page('c', 'search-snippet')] }, { sources: [page('a', 'search-snippet')] }]
    expect(countExcerpts(claims)).toEqual({ beside: 1, alone: 1 })
  })

  it('counts each claim once, at its best source', () => {
    const count = countClaims([{ sources: [source('search-snippet'), source('full-text')] }, { sources: [source('abstract')] }, { sources: [source('search-snippet')] }, { sources: [] }])
    expect(count).toEqual({ total: 4, opened: 1, abstract: 1, excerpt: 2 })
  })
})

describe('the years on a window that shows a part of the world', () => {
  const homes = new Map([['thai', 700], ['nepal', 650], ['mexico', 100], ['maui', 0]].map(([id, x]) => [id as string, { id: id as string, x: x as number, y: 0 }]))
  const fits = (group: { x: number }[]) => Math.max(...group.map(({ x }) => x)) - Math.min(...group.map(({ x }) => x)) <= 80

  it('shows strains that lie too far apart one group after the other, each of them once and in the same year', () => {
    const steps = splitSteps([{ year: 1960, ids: ['thai', 'mexico', 'nepal', 'maui'] }, { year: 1970, ids: ['mexico'] }], homes, fits)
    expect(steps).toEqual([
      { year: 1960, ids: ['thai', 'nepal'] },
      { year: 1960, ids: ['mexico'] },
      { year: 1960, ids: ['maui'] },
      { year: 1970, ids: ['mexico'] },
    ])
  })

  it('does not let a strain begin in the year something ended', () => {
    expect(yearSteps([{ id: 'a', era: 'legal crop until 1987' }, { id: 'b', era: 'by 2016' }])).toEqual([
      { year: 2016, ids: ['b'] },
      { year: null, ids: ['a'] },
    ])
  })
})
