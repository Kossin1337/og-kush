import { describe, expect, it } from 'vitest'
import { papers, terpenes } from '@/lib/data'
import { matchesFilters, NO_FILTERS, type PaperFilters, toLibraryEntry } from '@/lib/paperFilters'
import { READ_IDS, resultOf } from '@/lib/paperResult'
import { countResults, resultSentence } from '@/lib/paperSentence'

const entries = papers.map(toLibraryEntry)
const entry = (id: string) => {
  const found = entries.find((item) => item.id === id)
  if (!found) throw new Error(id)
  return found
}

describe('resultOf', () => {
  it('takes the marker first, then the field in the data, then our reading', () => {
    const paper = { id: 'chua-2013-terpene-stones', outcome: 'benefit' }
    expect(resultOf(paper, ['null'], 'people')).toBe('null')
    expect(resultOf(paper, [], 'people')).toBe('effect')
    expect(resultOf({ id: paper.id }, [], 'people')).toBe('mixed')
  })
  it('never calls plant chemistry an effect', () => {
    expect(entries.filter(({ subject, result }) => subject === 'chemistry' && !['measured', 'safety', 'null'].includes(result))).toEqual([])
  })
  it('has a reading only for papers in the library', () => {
    expect(READ_IDS.filter((id) => !papers.some((paper) => paper.id === id))).toEqual([])
  })
  it('never makes a paper sound better than the terpene claim that rests on it alone', () => {
    const claims = terpenes.flatMap(({ evidence }) => evidence).filter(({ paperIds }) => paperIds.length === 1)
    for (const { paperIds, outcome } of claims) {
      const { result, id } = entry(paperIds[0]!)
      if (outcome !== 'effect' && outcome !== null) expect([id, result === 'effect']).toEqual([id, false])
    }
  })
  it('counts every paper once', () => {
    expect(countResults(entries).reduce((sum, { count }) => sum + count, 0)).toBe(papers.length)
  })
})

describe('resultSentence', () => {
  const say = (change: Partial<PaperFilters>) => {
    const filters = { ...NO_FILTERS, ...change }
    return resultSentence(entries.filter((item) => matchesFilters(item, filters)), filters).replace(/^\d+/, 'N')
  }
  it('opens with the whole library', () => {
    expect(resultSentence(entries, NO_FILTERS)).toMatch(/^\d+ of our \d+ papers studied people$/)
    expect(say({ sort: 'newest' })).toMatch(/^N of our \d+ papers studied people$/)
  })
  it('says what was asked for and what came out', () => {
    expect(say({ topic: 'sleep', found: ['null'] })).toMatch(/^(N|No) papers? on sleep found no clear effect$/)
    expect(say({ q: 'rats' })).toBe('N papers mention “rats”')
    expect(say({ q: 'rats', found: ['safety'] })).toBe('N papers with “rats” are about safety')
    expect(say({ terpene: 'limonene', who: 'animals' })).toBe('N papers on limonene in animals')
    expect(say({ who: 'chemistry' })).toBe('N chemistry papers')
    expect(say({ type: 'rct', since: 2020 })).toBe('N human trials from 2020 on')
    expect(say({ terpene: 'ocimene', who: 'people' })).toBe('No papers on ocimene in people')
  })
  it('counts one paper as one', () => {
    const filters = { ...NO_FILTERS, terpene: 'camphene', who: 'people' as const }
    expect(resultSentence([entry('chua-2013-terpene-stones')], filters)).toBe('1 paper on camphene in people')
    expect(resultSentence([entry('chua-2013-terpene-stones')], { ...filters, who: '', found: ['safety', 'null'] })).toBe(
      '1 paper on camphene is about safety or found no clear effect',
    )
  })
})
