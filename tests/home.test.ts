import { readFileSync } from 'node:fs'
import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { noseData } from '@/components/home/noseData'
import { planetData } from '@/components/home/planetData'
import { matchesFilters, NO_FILTERS, toLibraryEntry } from '@/lib/paperFilters'
import { GROUPS, humanTrials, isTiny, NO_COUNT, PEOPLE } from '@/components/home/trials'
import { lineage, papers, strains, terpenes } from '@/lib/data'

const WORDS: Record<number, string> = { 80: 'Eighty' }

describe('people in the trials on the home page', () => {
  it('counts every human trial in the library', () => {
    const ids = papers.filter(({ evidenceLevel }) => evidenceLevel === 'rct').map(({ id }) => id)
    expect([...Object.keys(PEOPLE), ...NO_COUNT].sort()).toEqual(ids.sort())
    for (const id of NO_COUNT) expect(papers.find((paper) => paper.id === id)!.limitations).toMatch(/does not say how many|neither the number of people|no number of people/)
  })

  it.each(Object.entries(PEOPLE))('%s: numbers stand in the entry', (id, { people, took, marked }) => {
    const { finding, limitations } = papers.find((paper) => paper.id === id)!
    const stands = (number: number) => new RegExp(`\\b(${number}|${WORDS[number] ?? number})\\b`).test(`${finding} ${limitations}`.replace(/(\d),(\d)/g, '$1$2'))
    const total = people.reduce((sum, group) => sum + group, 0)
    // "15 people per group" stands for both groups.
    expect(people.every(stands) && (people.length === 1 || stands(total) || people[0] !== people[1])).toBe(true)
    if (marked) expect(stands(marked)).toBe(true)
    if (took) expect([1, people.length]).toContain(took.length)
  })

  it('has a band for the result of every trial, in the order the canvas fills them', () => {
    const order = humanTrials(papers).map(({ result }) => GROUPS.indexOf(result as (typeof GROUPS)[number]))
    expect(order.filter((band) => band < 0)).toEqual([])
    expect(order).toEqual([...order].sort())
  })
  it('has no more trials in a band than the styles can name under a pointer, and the library finds them all', () => {
    const css = readFileSync('src/components/home/Crowd.module.scss', 'utf8')
    const most = Number(/@for \$i from 1 through (\d+)/.exec(css)![1])
    const entries = papers.map(toLibraryEntry)
    for (const result of GROUPS) {
      const band = humanTrials(papers).filter((trial) => trial.result === result)
      expect(band.length).toBeLessThanOrEqual(most)
      const found = entries.filter((item) => matchesFilters(item, { ...NO_FILTERS, type: 'rct', found: [result] })).map(({ id }) => id)
      expect(band.filter(({ id }) => !found.includes(id)).map(({ id }) => id)).toEqual([])
    }
  })
  it('says under a trial only what its entry says people took', () => {
    const entry = (id: string) => papers.find((paper) => paper.id === id)!
    expect(entry('thiele-2018-lennox-gastaut').limitations).toMatch(/Side effects came up in 86% with CBD and 69% with placebo.*12 of 86.*1 of 85/)
    expect(entry('bonn-miller-2021-ptsd').limitations).toMatch(/About 20 people per group/)
    expect(entry('bonn-miller-2021-ptsd').finding).toMatch(/one of three kinds of cannabis or placebo/)
    expect(entry('spindle-2024-limonene-thc').limitations).toMatch(/Only 12 people got the 15 mg dose/)
    expect(entry('johnson-2023-myrcene-driving').finding).toMatch(/In 10 men, a 15 mg oral capsule of pure beta-myrcene/)
  })

  it('draws the placebo group apart and says so, so nobody counts it as treated', () => {
    for (const [id, { people, took, placebo }] of Object.entries(PEOPLE)) {
      expect(Boolean(took?.some((line) => /placebo/.test(line))), id).toBe(Boolean(took && placebo))
      if (!placebo) continue
      expect(people.length, id).toBe(2)
      expect(papers.find((paper) => paper.id === id)!.finding, id).toMatch(/placebo/)
      if (took) expect(took.at(-1), id).toBe(`${people[1]} took placebo, drawn as outlines`)
    }
  })

  it('marks every trial that someone stood to gain from', () => {
    for (const { id, ties } of humanTrials(papers)) expect(ties).toBe(Boolean(papers.find((paper) => paper.id === id)!.interests))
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

  it('puts strains that are said to smell of the word first, and knows which ones are not', () => {
    for (const { word, strains: own } of smells) {
      for (const { aromas, matches } of own) expect(matches, word).toBe(aromas.includes(word))
      expect(own.map(({ matches }) => matches), word).toEqual(own.map(({ matches }) => matches).toSorted((a, b) => Number(b) - Number(a)))
    }
    expect(smells.find(({ word }) => word === 'floral')!.strains[0]!.id).toBe('purple-cream')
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
