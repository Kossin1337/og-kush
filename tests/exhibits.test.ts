import { describe, expect, it } from 'vitest'
import { CAPSULE, DIALS, HEART, KNOWN, MISSING, MODEL, ODDS, ROAD, ROAD_TEXT, SEIZURES, SHARES } from '@/components/research/about/exhibits/data'
import { EXHIBITS } from '@/components/research/about/exhibits'
import { LOOK } from '@/components/research/about/look'
import { papers } from '@/lib/data'
import { topicPage } from '@/lib/topicPages'

const known = new Map(papers.map((paper) => [paper.id, paper]))
const entry = (...ids: string[]) =>
  ids.map((id) => `${known.get(id)!.title} ${known.get(id)!.finding} ${known.get(id)!.limitations}`).join(' ').replace(/(\d),(\d)/g, '$1$2')
const has = (text: string, number: number | string) => new RegExp(`(?<![\\d.])${String(number).replace('.', '\\.')}(?![\\d]|\\.\\d)`).test(text)
const digits = (text: string) => text.match(/\d+(?:\.\d+)?/g) ?? []

describe('every number in a drawing stands in the entry it comes from', () => {
  it('driving', () => {
    const simulator = entry(ROAD[0]!.paperId)
    expect(['30', '90', '3.5', '4.5'].filter((number) => !has(simulator, number))).toEqual([])
    const car = entry(ROAD[1]!.paperId)
    expect(['40', '100', '4', '5'].filter((number) => !has(car, number))).toEqual([])
    expect([MODEL.most, MODEL.almostAll].filter((number) => !has(entry(MODEL.paperId), number))).toEqual([])
    const all = entry(...ROAD_TEXT.map(({ paperId }) => paperId))
    expect(ROAD_TEXT.flatMap(({ text }) => digits(text)).filter((number) => !has(all, number))).toEqual([])
  })
  it('sleep', () => {
    const wrong = DIALS.flatMap(({ part, text, unit, paperId }) =>
      [String(part), ...digits(`${text} ${unit.replace('100', '')}`)].filter((number) => !has(entry(paperId), number)).map((number) => `${paperId}: ${number}`),
    )
    expect(wrong).toEqual([])
  })
  it('the heart, psychosis and dependence take theirs from `ranges`', () => {
    const used = [
      ...HEART.flatMap(({ rows }) => rows),
      ...ODDS.names.map((_, range) => ({ paperId: ODDS.paperId, range })),
      ...SHARES.groups.map(({ range }) => ({ paperId: SHARES.paperId, range })),
    ]
    expect(used.filter(({ paperId, range }) => !known.get(paperId)?.ranges?.[range])).toEqual([])
    const all = papers.flatMap(({ id, ranges = [] }) => ranges.map((range) => ({ id, ...range })))
    expect(all.filter(({ value, low, high }) => !(low < value && value < high))).toEqual([])
    // Nothing is held and not shown.
    expect(all.length).toBe(used.length)
  })
  it('nausea and epilepsy', () => {
    const trial = entry(CAPSULE.paperId)
    expect(CAPSULE.rows.flatMap(({ placebo, given }) => [placebo, given]).filter((number) => !trial.includes(`${number}%`))).toEqual([])
    const dravet = entry(SEIZURES.paperId)
    expect(SEIZURES.groups.flatMap(({ before, during }) => [before, during]).filter((number) => !has(dravet, number))).toEqual([])
  })
  it('other medicines', () => {
    const words: Record<string, string> = { five: '5' }
    const wrong = KNOWN.flatMap(({ medicines }) => medicines).flatMap(({ name, text, times = [], paperIds }) => {
      const source = entry(...paperIds)
      // An increase of 500% is 6 times the amount, 43% more is 1.43 times.
      const from = `${source} ${/500%/.test(source) ? '6' : ''} ${/43%/.test(source) ? '1.43' : ''} ${Object.entries(words).map(([word, number]) => (source.includes(word) ? number : '')).join(' ')}`
      return [...digits(text), ...times.map(String)].filter((number) => !has(from, number)).map((number) => `${name}: ${number}`)
    })
    expect(wrong).toEqual([])
  })
})

it('names as missing only medicines that no paper is about, and says so where a search finds it', () => {
  const held = MISSING.flatMap(({ name, words }) => papers.filter((paper) => words.test(`${paper.title} ${paper.finding} ${paper.plain}`)).map(({ id }) => `${name}: ${id}`))
  expect(held).toEqual([])
  const gaps = topicPage('other-medicines')!.gaps.map((line) => ('note' in line ? line.note : line.text)).join(' ')
  expect(MISSING.filter(({ name }) => !gaps.includes(name)).map(({ name }) => name)).toEqual([])
})

it('shows only papers that the page itself explains', () => {
  const used: Record<string, string[]> = {
    driving: [...ROAD.map(({ paperId }) => paperId), MODEL.paperId],
    sleep: DIALS.map(({ paperId }) => paperId),
    heart: HEART.flatMap(({ rows }) => rows.map(({ paperId }) => paperId)),
    nausea: [CAPSULE.paperId],
    epilepsy: [SEIZURES.paperId],
    psychosis: [ODDS.paperId],
    dependence: [SHARES.paperId],
    'other-medicines': KNOWN.flatMap(({ medicines }) => medicines.flatMap(({ paperIds }) => paperIds)),
  }
  for (const [slug, ids] of Object.entries(used)) {
    const people = topicPage(slug)!.people.map(({ id }) => id)
    expect([slug, ids.filter((id) => !people.includes(id))]).toEqual([slug, []])
  }
  expect(Object.keys(EXHIBITS).sort()).toEqual(Object.keys(used).sort())
  expect(Object.entries(LOOK).filter(([, { arrangement }]) => arrangement === 'own').map(([slug]) => slug).sort()).toEqual(Object.keys(used).sort())
})
