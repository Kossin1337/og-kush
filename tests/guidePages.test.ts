import { describe, expect, it } from 'vitest'
import { pretendTrials, stackTrials } from '@/components/learn/chance'
import { guides } from '@/components/learn/guides'
import { sentencesOf } from '@/components/learn/types'
import { ENTOURAGE_TESTS } from '@/components/learn/figureData'
import { arrangeBlooms, arrangeRow, arrangeYears, bloomRadius, FIELD, nextSpot, ROW, seedAt, spotAt } from '@/components/research/bloom'
import { checkedText } from '@/components/research/CheckBadge'
import { contrast, fieldOf } from '@/components/terpenes/ink'
import { papers } from '@/lib/data'
import { TERPENE_COLORS } from '@/lib/terpeneColors'
import type { Verification } from '@/lib/types'

describe('terpene fields', () => {
  it('carry small text at AA contrast in every terpene colour', () => {
    for (const color of Object.values(TERPENE_COLORS)) {
      const { background, ink } = fieldOf(color)
      expect(contrast(background, ink)).toBeGreaterThanOrEqual(4.5)
    }
  })
})

describe('sentences set large in guides', () => {
  it('split without changing the words', () => {
    const text = 'It said “if proven”. Not significant (p = 0.08). “Sativa” did not. Why? Because.'
    expect(sentencesOf(text)).toHaveLength(5)
    expect(sentencesOf(text).join(' ')).toBe(text)
  })

  it('exist in the guide', () => {
    for (const { sections } of guides) {
      for (const block of sections.flatMap(({ blocks }) => blocks)) {
        if (block.type !== 'text' || !block.pull) continue
        const [item, sentence = 0] = block.pull
        const statement = block.items[item]
        expect(statement).toBeDefined()
        expect(sentencesOf(statement && 'cites' in statement ? statement.text : (statement?.note ?? ''))[sentence]).toBeTruthy()
      }
    }
  })
})

describe('evidence blooms', () => {
  it('keep every mark inside the drawing and off its neighbours', () => {
    const seeds = Array.from({ length: 60 }, (_, index) => seedAt(index))
    seeds.forEach(([x, y], index) => {
      expect(Math.hypot(x, y) + 0.42).toBeLessThan(bloomRadius(index + 1))
      for (const [a, b] of seeds.slice(0, index)) expect(Math.hypot(x - a, y - b)).toBeGreaterThan(0.84)
    })
  })
})

describe('pretend trials', () => {
  it('fit the plot at every group size', () => {
    for (let people = 5; people <= 150; people += 1) {
      const highest = Math.max(...stackTrials(pretendTrials(people)).map(({ level }) => level))
      expect(highest).toBeLessThan(18)
    }
  })
})

describe('marks of the research chart', () => {
  const ids = (name: string, count: number) => Array.from({ length: count }, (_, index) => `${name}-${index}`)
  const closest = (spots: Map<string, [number, number]>) => {
    const all = [...spots.values()]
    return Math.min(...all.flatMap(([x, y], index) => all.slice(index + 1).map(([a, b]) => Math.hypot(a - x, b - y))))
  }
  const inside = (spots: Map<string, [number, number]>) =>
    [...spots.values()].every(([x, y]) => x >= 0 && x <= FIELD.width && y >= 0 && y <= FIELD.height)

  it('give every paper one place inside the field, without overlap', () => {
    const { spots, scale } = arrangeBlooms([
      { key: 'people', ids: ids('p', 58) },
      { key: 'none', ids: [] },
      { key: 'animals', ids: ids('a', 21) },
      { key: 'cells', ids: ids('c', 11) },
      { key: 'chemistry', ids: ids('m', 40) },
    ])
    expect(spots.size).toBe(130)
    expect(inside(spots)).toBe(true)
    expect(closest(spots)).toBeGreaterThan(scale * 0.5)
  })

  it('stand in one row in a low window, each with room for its name', () => {
    const heaps = [
      { key: 'people', name: 'People', ids: ids('p', 90) },
      { key: 'reviews', name: 'Other reviews', ids: ids('r', 6) },
      { key: 'animals', name: 'Animals', ids: ids('a', 21) },
      { key: 'cells', name: 'Cells', ids: ids('c', 11) },
      { key: 'chemistry', name: 'Chemistry', ids: ids('m', 40) },
    ]
    const { spots, labels, scale } = arrangeRow(heaps)
    expect([...spots.values()].every(([x, y]) => x >= 0 && x <= ROW.width && y >= 0 && y <= ROW.height)).toBe(true)
    expect(closest(spots)).toBeGreaterThan(scale * 0.5)
    expect(new Set(labels.map(({ y }) => y)).size).toBe(1)
    labels.slice(1).forEach(({ x }, index) =>
      expect(x - labels[index]!.x).toBeGreaterThan(((heaps[index]!.name.length + heaps[index + 1]!.name.length) * 0.74) / 2 + 2),
    )
  })

  it('stand in the column of their year', () => {
    const papers = [
      { id: 'old', year: 1999 },
      { id: 'undated', year: null },
      { id: 'a', year: 2020 },
      { id: 'b', year: 2020 },
      { id: 'c', year: 2021 },
    ]
    const { spots } = arrangeYears(papers, 2015, 2021)
    expect(spots.size).toBe(papers.length)
    expect(inside(spots)).toBe(true)
    expect(spots.get('a')![0]).toBe(spots.get('b')![0])
    expect(spots.get('c')![0]).toBeGreaterThan(spots.get('a')![0])
    expect(spots.get('old')![0]).toBeLessThan(spots.get('a')![0])
  })

  it('can be reached with arrow keys and by touch', () => {
    const spots = new Map<string, [number, number]>([
      ['left', [1, 5]],
      ['middle', [5, 5]],
      ['right', [9, 5]],
      ['below', [5, 9]],
    ])
    expect(nextSpot(spots, 'left', 'ArrowRight')).toBe('middle')
    expect(nextSpot(spots, 'middle', 'ArrowDown')).toBe('below')
    expect(nextSpot(spots, 'left', 'ArrowLeft')).toBeNull()
    expect(nextSpot(spots, 'left', 'Enter')).toBeNull()
    expect(spotAt(spots, 5.6, 5.4)).toBe('middle')
    expect(spotAt(spots, 20, 20)).toBeNull()
  })
})

describe('how far the checking has come', () => {
  const papers = (...levels: Verification[]) => levels.map((verification) => ({ verification }))

  it('is said without claiming more than was done', () => {
    expect(checkedText(papers('full-text', 'abstract', 'search-snippet'))).toBe('1 of 3 opened in full text')
    expect(checkedText(papers('full-text', 'full-text'))).toBe('All 2 opened in full text')
    expect(checkedText(papers('abstract', 'abstract'))).toBe('Checked against abstracts only')
    expect(checkedText(papers('abstract', 'search-snippet'))).toBe('Not opened in full text yet')
  })
})

describe('tests of the entourage effect', () => {
  it('quote only numbers that stand in the entry of their paper', () => {
    for (const { paperId, text } of ENTOURAGE_TESTS) {
      const paper = papers.find(({ id }) => id === paperId)
      const entry = `${paper?.finding} ${paper?.limitations ?? ''} ${paper?.title}`.replace(/,/g, '')
      for (const number of text.replace(/,/g, '').match(/\d+(\.\d+)?/g) ?? []) {
        expect(entry, `${paperId}: ${number}`).toContain(number)
      }
    }
  })
})
