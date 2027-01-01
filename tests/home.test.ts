import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { noseData } from '@/components/home/noseData'
import { planetData } from '@/components/home/planetData'
import { humanTrials, isTiny, PEOPLE } from '@/components/home/trials'
import { lineage, papers, strains, terpenes } from '@/lib/data'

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

  it('says that the sleep trial found very little', () => {
    expect(humanTrials(papers).filter(isTiny).map(({ id }) => id)).toEqual(['wang-2025-cbd-terpenes-sleep'])
  })

  it('does not give geraniol the credit for capsules that were mostly ginger', () => {
    expect(PEOPLE['ricci-2022-geraniol-ibs']!.topic).toMatch(/^Ginger/)
  })

  it('keeps nulls and harms in view', () => {
    const results = humanTrials(papers).map(({ result }) => result)
    expect(results.filter((result) => result === 'null').length).toBeGreaterThan(2)
    expect(results.filter((result) => result === 'safety').length).toBeGreaterThan(3)
  })
})

describe('follow your nose', () => {
  const { smells, compared } = noseData(terpenes, strains)

  it('has both pictures of every bloom (rerun scripts/blooms/glow.mjs if not)', () => {
    const files = smells.flatMap(({ id, strains: own }) => own.flatMap((strain) => ['', '-calm'].map((state) => `public/blooms/glow/${strain.id}-${id}${state}.webp`)))
    expect(files.filter((file) => !existsSync(new URL(`../${file}`, import.meta.url)))).toEqual([])
  })

  it('never shows a smell with a single strain, or more strains than were compared', () => {
    expect(Math.min(...smells.map(({ strains: own }) => own.length))).toBeGreaterThan(1)
    expect(new Set(smells.flatMap(({ strains: own }) => own.map(({ id }) => id))).size).toBeLessThanOrEqual(compared)
  })
})

describe('planet', () => {
  it('ends on every name in the family tree', () => {
    const { chapters, planted, crossings } = planetData(lineage, new Set())
    expect(chapters.at(-1)!.total).toBe(lineage.nodes.length)
    expect(crossings.every(([a, b]) => planted[a] && planted[b])).toBe(true)
  })
})
