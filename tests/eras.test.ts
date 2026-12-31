import { describe, expect, it } from 'vitest'
import { lineage } from '@/lib/data'
import { erasByStrain, groupEras, parseEra, type TimelineEvent } from '@/lib/eras'

describe('parseEra', () => {
  it.each([
    ['1994', 1994, 1994],
    ['1992-1996', 1992, 1996],
    ['1992\u201396', 1992, 1996],
    ['1970s', 1970, 1979],
    ['early 1990s', 1990, 1993],
    ['mid-2000s (claimed)', 2004, 2006],
    ['late 1970s', 1977, 1979],
    ['late 1970s-1980s', 1977, 1989],
    ['late 1960s-1970s', 1967, 1979],
    ['1970s-1985', 1970, 1985],
    ['1970s-1990s (accounts vary)', 1970, 1999],
    ['1960s-1970s export era', 1960, 1979],
    ['late 1970s (export to the US)', 1977, 1979],
    ['around 2014', 2014, 2014],
    ['by 2016', null, 2016],
    ['before 1980', null, 1980],
    ['after 2004', 2004, null],
    ['after about 2014', 2014, null],
    ['1984 (one source says 1983)', 1984, 1984],
    ['16th century', 1500, 1599],
    ['late 19th century', 1867, 1899],
    ['1800s', 1800, 1899],
    ['500 BCE', -500, -500],
    ['500-300 BCE', -500, -300],
  ])('reads %s', (text, from, to) => {
    expect(parseEra(text)).toEqual({ from, to })
  })
  it.each([null, undefined, '', 'unknown', 'ancient', 'traditional'])('keeps %s unknown', (text) => {
    expect(parseEra(text)).toBeNull()
  })
  it('gives sane years for every dated strain in the data', () => {
    const odd = lineage.nodes.filter(({ era }) => {
      const span = parseEra(era)
      if (!era || !/\d{3}/.test(era)) return false
      return !span || (span.from ?? 1500) < 1500 || (span.to ?? 2026) > 2030 || (span.from ?? 0) > (span.to ?? Infinity)
    })
    expect(odd.map(({ id, era }) => `${id}: ${era}`)).toEqual([])
  })
})

const event = (id: string, era: string, year: number | null, strainIds: string[] = []) => ({ id, era, year, strainIds }) as TimelineEvent

describe('eras', () => {
  const eras = groupEras([event('1', 'Old days', 1900), event('2', 'Seed banks', 1984, ['named']), event('3', 'Now', 2010), event('4', 'Seed banks', 1990)])
  it('keeps the order of the data and joins repeated eras', () => {
    expect(eras.map(({ id, events }) => [id, events.length])).toEqual([
      ['era-old-days', 1],
      ['era-seed-banks', 2],
      ['era-now', 1],
    ])
  })
  it('assigns strains by name and by date, and leaves undated ones out', () => {
    const found = erasByStrain(
      [
        { id: 'named', era: null },
        { id: 'dated', era: 'early 1990s' },
        { id: 'wide', era: '1970s-1990s' },
        { id: 'seen', era: 'by 2016' },
        { id: 'since', era: 'after 2004' },
        { id: 'undated', era: null },
      ],
      eras,
    )
    expect(Object.fromEntries(found)).toEqual({
      named: ['era-seed-banks'],
      dated: ['era-seed-banks'],
      wide: ['era-old-days', 'era-seed-banks'],
      seen: ['era-now'],
      since: ['era-seed-banks'],
    })
  })
})
