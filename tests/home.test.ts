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

  it('says in plain words what the entry of the myrcene trial says', () => {
    const { finding, limitations } = papers.find(({ id }) => id === 'johnson-2023-myrcene-driving')!
    expect(limitations).toMatch(/n = 10, men only/)
    expect(finding).toMatch(/borderline/)
  })

  it('keeps trials without cannabis apart', () => {
    const effects = humanTrials(papers).filter(({ result }) => result === 'effect')
    const without = effects.filter(({ substance }) => substance === 'terpene').map(({ id }) => id)
    expect(without).toEqual(expect.arrayContaining(['worth-2009-cineole-copd', 'wang-2017-borneol-analgesia', 'ricci-2022-geraniol-ibs']))
    // The overview splits each result by substance and counts on this order.
    expect(effects.slice(-without.length).map(({ id }) => id)).toEqual(without)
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
