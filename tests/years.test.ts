import { describe, expect, it } from 'vitest'
import { checkOf, checkText } from '@/components/history/check'
import { lineage } from '@/lib/data'
import { firstYear, yearSteps } from '@/lib/years'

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
    expect(checkText([source('full-text'), source('full-text')])).toBe('All sources opened')
    expect(checkText([source('full-text'), source('search-snippet'), source('abstract')])).toBe('1 of 3 sources opened')
    expect(checkText([source('search-snippet'), source('search-snippet')])).toBe('Seen only in search excerpts')
  })
})
