import { describe, expect, it } from 'vitest'
import { boxOf, buildWorld, flight, inOrder, type Side, type Study } from '@/components/research/about/world'

const study = (id: string, result: Study['result'], count: number, sheets = false, side: Side = 'cannabis'): Study => ({
  id,
  result,
  count,
  sheets,
  side,
  faint: false,
})
const studies = [
  study('a', 'effect', 5174),
  study('b', 'effect', 5100),
  study('c', 'null', 30),
  study('d', 'mixed', 20),
  study('e', 'safety', 101, true),
  study('f', 'effect', 125),
]

describe('the world of a topic', () => {
  const world = buildWorld(studies)
  it('holds every study once, and none touches another', () => {
    expect(world.heads.map(({ id }) => id).sort()).toEqual(['a', 'b', 'c', 'd', 'e', 'f'])
    world.heads.forEach((a, index) =>
      world.heads.slice(index + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(a.r + b.r)),
    )
  })
  it('draws the area of a head in proportion to its people', () => {
    const [big, small] = ['a', 'f'].map((id) => world.heads.find((head) => head.id === id)!.r ** 2)
    expect(big! / small!).toBeGreaterThan((5174 / 125) * 0.8)
    expect(big! / small!).toBeLessThan((5174 / 125) * 1.2)
  })
  it('keeps a terpene alone apart from cannabis, and tells it last', () => {
    const both = [study('oil', 'null', 122, false, 'terpene'), ...studies]
    const { heads, groups } = buildWorld(both)
    const bottom = Math.max(...heads.filter(({ side }) => side === 'cannabis').map(({ y, r }) => y + r))
    const oil = heads.find(({ id }) => id === 'oil')!
    expect(oil.y - oil.r).toBeGreaterThan(bottom)
    expect(groups.filter(({ result }) => result === 'null')).toHaveLength(2)
    expect(inOrder(both).at(-1)!.id).toBe('oil')
  })
  it('lays sheets side by side, so the page can list them next to the picture', () => {
    const { heads, groups } = buildWorld([...studies, study('g', 'null', 1, true), study('h', 'safety', 1, true)])
    const sheets = heads.filter(({ sheets: asSheets }) => asSheets)
    expect(groups.filter(({ result }) => result === 'sheets')).toHaveLength(1)
    const box = boxOf(sheets)
    const others = heads.filter((head) => !head.sheets)
    expect(others.filter(({ x, y }) => x > box.left && x < box.right && y > box.top && y < box.bottom)).toEqual([])
  })
  it('tells what was not found first, and the largest study of each verdict first', () => {
    expect(inOrder(studies).map(({ id }) => id)).toEqual(['c', 'd', 'a', 'b', 'f', 'e'])
  })
})

describe('the flight between two studies', () => {
  const from = { x: 0, y: 0, across: 10 }
  const to = { x: 400, y: -120, across: 300 }
  it('starts and lands exactly', () => {
    const at = flight(from, to)
    expect(at(0)).toEqual(from)
    expect(at(1)).toEqual(to)
    expect(at(0.0001).across).toBeCloseTo(10, 1)
    expect(at(0.9999).x).toBeCloseTo(400, 0)
    expect(at(0.9999).across).toBeCloseTo(300, 0)
  })
  it('zooms out on a long way between two close views', () => {
    expect(flight(from, { ...to, across: 10 })(0.5).across).toBeGreaterThan(50)
  })
  it('only zooms when the middle stays', () => {
    expect(flight(from, { ...from, across: 1000 })(0.5)).toEqual({ x: 0, y: 0, across: expect.closeTo(100, 5) })
  })
})
