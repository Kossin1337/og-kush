import { describe, expect, it } from 'vitest'
import { ancestorsOf, parentsOf } from '@/lib/lineage'
import { searchStrains } from '@/lib/search'
import { spreadPoints } from '@/lib/spread'
import { terpeneWeights } from '@/lib/strainTerpenes'
import type { Lineage, LineageNode, Strain } from '@/lib/types'

const strain = (extra: Partial<Strain>): Strain => ({
  id: 'x',
  name: 'X',
  aliases: [],
  type: null,
  terpeneProfile: null,
  cannabinoids: null,
  notes: null,
  ...extra,
})

describe('searchStrains', () => {
  const list = [
    { id: 'sour-diesel', name: 'Sour Diesel', aliases: ['Sour D'] },
    { id: 'og-kush', name: 'OG Kush', aliases: [] },
    { id: 'bubba-kush', name: 'Bubba Kush', aliases: [] },
    { id: 'kush-mints', name: 'Kush Mints', aliases: [] },
  ]
  it('ignores case, spaces and punctuation', () => {
    expect(searchStrains(list, 'ogkush').map((s) => s.id)).toEqual(['og-kush'])
    expect(searchStrains(list, 'SOUR-d').map((s) => s.id)).toEqual(['sour-diesel'])
  })
  it('puts names that start with the query first, then short names', () => {
    expect(searchStrains(list, 'kush').map((s) => s.id)).toEqual(['kush-mints', 'og-kush', 'bubba-kush'])
  })
  it('returns everything for an empty query', () => {
    expect(searchStrains(list, ' ')).toHaveLength(4)
  })
})

describe('terpeneWeights', () => {
  it('sorts measured amounts and drops zeros', () => {
    const result = terpeneWeights(
      strain({
        terpeneProfile: {
          unit: '%',
          n: 1,
          method: null,
          sourceIds: ['p'],
          verification: 'abstract',
          values: { limonene: 0.2, myrcene: 0.6, guaiol: 0 },
        },
      }),
    )
    expect(result).toEqual({ ranked: false, weights: [{ id: 'myrcene', weight: 0.6 }, { id: 'limonene', weight: 0.2 }] })
  })
  it('marks order-only data as ranked', () => {
    expect(terpeneWeights(strain({ dominantTerpenes: ['myrcene', 'limonene'] }))?.ranked).toBe(true)
  })
  it('returns null when nothing is known', () => {
    expect(terpeneWeights(strain({}))).toBeNull()
  })
})

describe('lineage', () => {
  const node = (id: string) => ({ id, name: id }) as LineageNode
  const edge = (parent: string, child: string) => ({ parent, child, confidence: 'disputed' as const, sources: [] })
  const tree: Lineage = {
    nodes: ['a', 'b', 'c', 'd'].map(node),
    edges: [edge('a', 'b'), edge('b', 'd'), edge('c', 'd'), edge('d', 'a')],
  }
  it('finds direct parents', () => {
    expect(parentsOf(tree, 'd').map((r) => r.node.id)).toEqual(['b', 'c'])
  })
  it('walks ancestors nearest first and stops on cycles', () => {
    expect(ancestorsOf(tree, 'd')).toEqual(['b', 'c', 'a'])
  })
})

describe('spreadPoints', () => {
  it('separates stacked points and leaves lone ones exact', () => {
    const stacked = Array.from({ length: 10 }, (_, i) => ({ id: `a${i}`, x: 100, y: 100 }))
    const result = spreadPoints([...stacked, { id: 'lone', x: 400, y: 200 }])
    expect(result.find((p) => p.id === 'lone')).toEqual({ id: 'lone', x: 400, y: 200 })
    const gaps = result.flatMap((a, i) => result.slice(i + 1).map((b) => Math.hypot(a.x - b.x, a.y - b.y)))
    expect(Math.min(...gaps)).toBeGreaterThan(5)
  })
})
