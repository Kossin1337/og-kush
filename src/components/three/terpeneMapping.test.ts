import { describe, expect, it } from 'vitest'
import { allotCells, buildTerpeneCells, CELLS, describeTerpenes, normalizeWeights, rankShares, type TerpeneCell } from './terpeneMapping'

const profile = [
  { id: 'limonene', weight: 3 },
  { id: 'myrcene', weight: 6 },
  { id: 'humulene', weight: 1 },
]
const countOf = (cells: TerpeneCell[], id: string) => cells.filter((c) => c.id === id).length
const lengthOf = (cells: TerpeneCell[], id: string) => cells.find((c) => c.id === id)!.length

describe('normalizeWeights', () => {
  it('sums to 1 and sorts largest first', () => {
    const shares = normalizeWeights(profile)
    expect(shares.map((s) => s.id)).toEqual(['myrcene', 'limonene', 'humulene'])
    expect(shares.reduce((a, s) => a + s.share, 0)).toBeCloseTo(1)
    expect(shares[0]!.share).toBeCloseTo(0.6)
  })

  it('does not depend on unit or input order', () => {
    const scaled = [...profile].reverse().map((p) => ({ ...p, weight: p.weight * 37 }))
    const a = normalizeWeights(profile)
    normalizeWeights(scaled).forEach((s, i) => {
      expect(s.id).toBe(a[i]!.id)
      expect(s.share).toBeCloseTo(a[i]!.share)
    })
  })

  it('drops unusable values and merges duplicates', () => {
    const shares = normalizeWeights([
      { id: 'myrcene', weight: 1 },
      { id: 'myrcene', weight: 1 },
      { id: 'limonene', weight: 2 },
      { id: 'linalool', weight: 0 },
      { id: 'guaiol', weight: -1 },
      { id: 'ocimene', weight: NaN },
      { id: 'nerolidol', weight: Infinity },
    ])
    expect(shares).toEqual([
      { id: 'limonene', share: 0.5 },
      { id: 'myrcene', share: 0.5 },
    ])
  })
})

describe('allotCells', () => {
  it('uses every cell and gives a trace terpene at least one', () => {
    const counts = allotCells([{ id: 'a', share: 0.9995 }, { id: 'b', share: 0.0005 }], 100)
    expect(counts).toEqual([99, 1])
  })
})

describe('buildTerpeneCells, measured data', () => {
  it('gives the same form for the same data and a different one for other data', () => {
    expect(buildTerpeneCells(profile)).toEqual(buildTerpeneCells([...profile].reverse()))
    expect(buildTerpeneCells(profile)).not.toEqual(buildTerpeneCells([{ id: 'myrcene', weight: 1 }]))
  })

  it('makes cell counts and lengths follow the shares', () => {
    const cells = buildTerpeneCells(profile)
    expect(cells).toHaveLength(CELLS)
    expect(countOf(cells, 'myrcene')).toBe(CELLS * 0.6)
    expect(countOf(cells, 'limonene')).toBe(CELLS * 0.3)
    expect(lengthOf(cells, 'myrcene')).toBeGreaterThan(lengthOf(cells, 'limonene'))
    expect(lengthOf(cells, 'limonene')).toBeGreaterThan(lengthOf(cells, 'humulene'))
  })

  it('places the largest terpene on top', () => {
    const cells = buildTerpeneCells(profile)
    expect(cells[0]!.id).toBe('myrcene')
    expect(cells.at(-1)!.id).toBe('humulene')
    expect(cells[0]!.direction[1]).toBeGreaterThan(cells.at(-1)!.direction[1])
  })

  it('separates monoterpenes and sesquiterpenes by cell shape', () => {
    const shapes = new Map(buildTerpeneCells(profile).map((c) => [c.id, c.shape]))
    expect(shapes.get('myrcene')).toBe('mono')
    expect(shapes.get('humulene')).toBe('sesqui')
  })
})

describe('buildTerpeneCells, ranked data', () => {
  it('keeps the given order and ignores the weights', () => {
    const other = profile.map((p, i) => ({ ...p, weight: i * 100 }))
    expect(rankShares(profile).map((s) => s.id)).toEqual(['limonene', 'myrcene', 'humulene'])
    expect(buildTerpeneCells(profile, true)).toEqual(buildTerpeneCells(other, true))
  })

  it('uses equal counts, equal sizes, equal steps and only open rings', () => {
    const cells = buildTerpeneCells(profile, true)
    const [a, b, c] = profile.map((p) => lengthOf(cells, p.id)) as [number, number, number]
    expect(a - b).toBeCloseTo(b - c)
    expect(new Set(profile.map((p) => countOf(cells, p.id))).size).toBe(1)
    expect(new Set(cells.map((x) => x.width)).size).toBe(1)
    expect(cells.every((x) => x.shape === 'ring')).toBe(true)
  })
})

describe('empty input', () => {
  it('returns no cells and no text', () => {
    for (const ranked of [false, true]) {
      expect(buildTerpeneCells([], ranked)).toEqual([])
      expect(describeTerpenes([], ranked)).toBe('')
    }
    expect(buildTerpeneCells([{ id: 'myrcene', weight: 0 }])).toEqual([])
  })
})

describe('describeTerpenes', () => {
  it('gives percentages for measured data and only an order for ranked data', () => {
    expect(describeTerpenes(profile)).toBe('Share of reported terpenes: myrcene 60%, limonene 30%, humulene 10%')
    expect(describeTerpenes(profile, true)).not.toMatch(/\d/)
  })
})
