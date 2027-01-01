import { describe, expect, it } from 'vitest'
import { planetData } from '@/components/home/planetData'
import { humanTrials, PEOPLE } from '@/components/home/trials'
import { lineage, papers } from '@/lib/data'

const WORDS: Record<number, string> = { 80: 'Eighty' }

describe('people in the trials on the home page', () => {
  it('counts every human trial in the library', () => {
    const ids = papers.filter(({ evidenceLevel }) => evidenceLevel === 'rct').map(({ id }) => id)
    expect(Object.keys(PEOPLE).sort()).toEqual(ids.sort())
  })

  it.each(Object.entries(PEOPLE))('%s: numbers stand in the finding', (id, { people, marked }) => {
    const { finding } = papers.find((paper) => paper.id === id)!
    for (const number of marked ? [...people, marked] : people) {
      expect(finding).toMatch(new RegExp(`\\b(${number}|${WORDS[number] ?? number})\\b`))
    }
  })

  it('keeps nulls and harms in view', () => {
    const results = humanTrials(papers).map(({ result }) => result)
    expect(results.filter((result) => result === 'null').length).toBeGreaterThan(2)
    expect(results.filter((result) => result === 'safety').length).toBeGreaterThan(3)
  })
})

describe('planet', () => {
  it('ends on every name in the family tree', () => {
    const { chapters, planted, crossings } = planetData(lineage, new Set())
    expect(chapters.at(-1)!.total).toBe(lineage.nodes.length)
    expect(crossings.every(([a, b]) => planted[a] && planted[b])).toBe(true)
  })
})
