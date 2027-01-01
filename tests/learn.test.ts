import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { pretendTrials } from '@/components/learn/chance'
import Cite from '@/components/learn/Cite'
import { ENTOURAGE_TESTS, QUIZ_STRAINS, SIGNALS } from '@/components/learn/figureData'
import { citedIds, guides, isSourced, statementsOf } from '@/components/learn/guides'
import { profileBlanks, profileDistance, profileSpread } from '@/components/learn/profileSpread'
import { CORRECTIONS } from '@/components/research/corrections'
import { shortCite } from '@/components/research/paperInfo'
import { papers, strains } from '@/lib/data'

const known = new Map(papers.map((paper) => [paper.id, paper]))

describe('Cite', () => {
  it('links to the paper', () => {
    expect(renderToStaticMarkup(createElement(Cite, { ids: ['russo-2011-taming-thc'] }))).toContain(
      'href="/research/russo-2011-taming-thc"',
    )
  })
  it('throws on an unknown id, which stops the build', () => {
    expect(() => renderToStaticMarkup(createElement(Cite, { ids: ['nobody-2099'] }))).toThrow('nobody-2099')
  })
})

describe.each(guides.map((guide) => [guide.slug, guide] as const))('guide %s', (_, guide) => {
  it('cites only papers in the library', () => {
    expect(citedIds(guide).filter((id) => !known.has(id))).toEqual([])
    expect(citedIds(guide).length).toBeGreaterThan(0)
  })
  it('has no digits in statements without a source', () => {
    const numbers = statementsOf(guide).flatMap((item) => (!isSourced(item) && /\d/.test(item.note) ? item.note : []))
    expect(numbers).toEqual([])
  })
  it('has no two papers with the same short name', () => {
    const names = citedIds(guide).flatMap((id) => shortCite(known.get(id) ?? papers[0]!))
    expect(new Set(names).size).toBe(names.length)
  })
  it('leads to other guides that exist', () => {
    const slugs = guides.map(({ slug }) => slug)
    expect(guide.next.filter((slug) => !slugs.includes(slug) || slug === guide.slug)).toEqual([])
  })
  it('repeats numbers that appear in the papers it cites', () => {
    const digits = (text: string) => text.replace(/(\d),(\d)/g, '$1$2').match(/\d+(?:\.\d+)?/g) ?? []
    const missing = statementsOf(guide).flatMap((item) => {
      if (!isSourced(item)) return []
      const source = item.cites
        .map((id) => known.get(id))
        .map((paper) => `${paper?.title} ${paper?.finding} ${paper?.limitations} ${paper?.year}`)
        .join(' ')
      const have = new Set(digits(source))
      return digits(item.text)
        .filter((number) => !have.has(number))
        .map((number) => `${number} in "${item.text}"`)
    })
    expect(missing).toEqual([])
  })
})

describe('figure data', () => {
  it('names papers that exist', () => {
    const ids = [...ENTOURAGE_TESTS.map(({ paperId }) => paperId), ...SIGNALS.flatMap(({ cites }) => cites)]
    expect(ids.filter((id) => !known.has(id))).toEqual([])
  })
  it('agrees with the tags in the data', () => {
    const wrong = ENTOURAGE_TESTS.filter(({ paperId, verdict }) => {
      const finding = known.get(paperId)?.finding ?? ''
      return (
        // Lavigne 2021 is tagged so by its authors' claim, but never tested THC.
        (finding.startsWith('SUPPORTS ENTOURAGE') && verdict !== 'found' && paperId !== 'lavigne-2021-cannabimimetic') ||
        (finding.startsWith('NULL RESULT') && verdict !== 'none')
      )
    })
    expect(wrong).toEqual([])
  })
  it('keeps the quiz honest: one study, two indicas, and the odd one looks more like the first', () => {
    const picked = QUIZ_STRAINS.map((id) => strains.find((strain) => strain.id === id)!)
    expect(picked.map(({ terpeneProfile }) => terpeneProfile?.sourceIds)).toEqual(picked.map(() => ['fischedick-2017']))
    expect(picked.map(({ type }) => type)).toEqual(['indica', 'hybrid', 'indica'])
    const [a, b, c] = picked.map(({ terpeneProfile }) => terpeneProfile!.values)
    expect(profileDistance(a!, b!)).toBeLessThan(profileDistance(a!, c!) / 2)
  })
})

describe('profile notes', () => {
  const chemdog = strains.find(({ id }) => id === 'chemdog')!
  it('pairs averages with spreads, and needs a spread for every value', () => {
    expect(profileSpread(chemdog)?.find(({ id }) => id === 'myrcene')).toEqual({ id: 'myrcene', mean: 3, sd: 3.2 })
    const profile = chemdog.terpeneProfile!
    expect(profileSpread({ ...chemdog, terpeneProfile: { ...profile, spread: { myrcene: 3.2 } } })).toBeNull()
    expect(profileSpread({ ...chemdog, terpeneProfile: null })).toBeNull()
  })
  it('reads what was too low and what was not detected', () => {
    expect(profileBlanks(chemdog)).toEqual({ tooLow: ['alpha-pinene', 'terpinolene'], notDetected: ['ocimene'] })
  })
})

describe('pretendTrials', () => {
  it('is repeatable and centred on no difference', () => {
    expect(pretendTrials(20)).toEqual(pretendTrials(20))
    const gaps = pretendTrials(20, 2000)
    expect(Math.abs(gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length)).toBeLessThan(0.05)
  })
  it('spreads as theory says: the square root of 2 / n', () => {
    for (const n of [12, 125]) {
      const gaps = pretendTrials(n, 3000)
      const spread = Math.sqrt(gaps.reduce((sum, gap) => sum + gap * gap, 0) / gaps.length)
      expect(spread / Math.sqrt(2 / n)).toBeGreaterThan(0.95)
      expect(spread / Math.sqrt(2 / n)).toBeLessThan(1.05)
    }
  })
})

describe('corrections', () => {
  it('point to papers that exist', () => {
    expect(CORRECTIONS.flatMap(({ paperIds = [] }) => paperIds).filter((id) => !known.has(id))).toEqual([])
  })
})
