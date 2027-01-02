import { describe, expect, it } from 'vitest'
import { GET } from '@/app/search-index.json/route'
import { echoOf } from '@/lib/asked'
import { papers, strains } from '@/lib/data'
import { gapIn, GAPS } from '@/lib/gaps'
import { normaliseText } from '@/lib/paperFilters'
import { admission, searchSite, type SearchEntry } from '@/lib/siteSearch'

const entries = (await GET().json()) as SearchEntry[]
const first = (query: string) => searchSite(entries, query)[0]?.href

/** The word stands in the entry, but the paper is not about it. */
const NOT_ABOUT: Record<string, string> = {
  'porr-2020-diabetes-review': 'people with diabetes, some of whom also had kidney disease',
  'pini-2012-nabilone-overuse-headache': 'nabilone against ibuprofen, never together',
  'heger-mahn-2014-silexan-pill': 'lavender oil with the pill, no cannabis',
  'kim-2014-camphene-liver': 'mice, and signals of insulin in the body',
  'matthys-2000-terpenes-bronchitis': 'terpenes against an antibiotic, no cannabis',
  'meister-1999-terpenes-chronic-bronchitis': 'how many needed antibiotics, no cannabis',
  'ho-2026-bcp-breath-hold': 'divers who hold their breath on purpose',
}

describe('what we admit we do not hold', () => {
  it('is true: no paper is about it', () => {
    const wrong = GAPS.filter(({ none }) => none).flatMap(({ asks }) =>
      papers.filter(({ id, title, finding }) => !NOT_ABOUT[id] && asks.test(normaliseText(`${title} ${finding}`))).map(({ id }) => `${asks} ${id}`),
    )
    expect(wrong).toEqual([])
  })
  it('never stands in the way of a strain', () => {
    const blocked = strains.filter(({ name }) => admission(name, searchSite(entries, name))).map(({ name }) => name)
    expect(blocked).toEqual([])
  })
  it.each(['can my dog eat weed', 'greening out', 'weed and lithium', 'how long does weed stay in your system', 'levothyroxine and cbd'])('answers "%s"', (query) => {
    expect(gapIn(query)).toBeDefined()
    expect(searchSite(entries, query).some(({ kind }) => kind === 'Strain')).toBe(false)
  })
})

describe('which strain is strongest', () => {
  it.each(['strongest strain', 'which strain has the most thc', 'highest thc', 'highest in thc', 'strain with the highest amount of thc', 'strong thc weed', 'strongest thc strain', 'most potent weed', 'what weed has the most THC?'])(
    '"%s" gets the same answer',
    (query) => {
      const hits = searchSite(entries, query)
      expect(admission(query, hits)?.text).toMatch(/^We do not rank strains by strength/)
      expect(hits[0]?.href).toBe('/strains?sort=thc')
    },
  )
  it.each(['does thc help with sleep', 'how strong is the evidence', 'thc', 'how much thc is too much'])('"%s" is another question', (query) => {
    expect(gapIn(query)?.text ?? '').not.toMatch(/rank strains/)
  })
})

describe('medical words', () => {
  it.each([
    ['zoloft', 'other-medicines'],
    ['xarelto', 'other-medicines'],
    ['can i smoke with my blood pressure pills', 'other-medicines'],
    ['weed and birth control', 'other-medicines'],
    ['clobazam', 'other-medicines'],
    ['epidiolex', 'epilepsy'],
    ['afib', 'heart'],
    ['coronary artery disease', 'heart'],
    ['pregnent', 'pregnancy'],
    ['can i take xanax with weed', 'other-medicines'],
  ])('"%s" opens %s', (query, slug) => {
    expect(first(query)).toBe(`/research/about/${slug}`)
  })
})

describe('echoOf', () => {
  it('names the word the page is not about', () => {
    expect(echoOf(entries, 'does weed help with arthritis', '/research/about/pain')).toMatchObject({ word: 'arthritis' })
    expect(echoOf(entries, 'can i smoke after a heart bypass', '/research/about/heart')?.word).toBeUndefined()
    expect(echoOf(entries, 'what is the strongest thing for pain', '/research/about/pain')?.word).toBeUndefined()
    expect(echoOf(entries, 'will i fail a drug test at work', '/research/about/driving')?.gap).toMatch(/no page on drug tests/)
    expect(echoOf(entries, 'sleep', '/research/about/sleep')).toBeNull()
    expect(echoOf(entries, 'which strain makes me less paranoid', '/research/about/anxiety')?.strain).toBe(true)
  })
})
