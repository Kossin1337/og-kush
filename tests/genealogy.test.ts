import { describe, expect, it } from 'vitest'
import { lineage } from '@/lib/data'
import { ancestorDistances, descendantDistances, kinship, layoutGenealogy, settle, shortName } from '@/lib/genealogy'
import type { Confidence, Lineage, LineageNode } from '@/lib/types'

const tree = (links: [string, string, Confidence?][], extra: string[] = []): Lineage => {
  const ids = [...new Set([...links.flatMap(([a, b]) => [a, b]), ...extra])]
  return {
    nodes: ids.map((id) => ({ id, name: id, kind: 'cultivar', confidence: 'documented', sources: [] }) as unknown as LineageNode),
    edges: links.map(([parent, child, confidence = 'documented']) => ({ parent, child, confidence, sources: [] })),
  }
}

describe('kinship', () => {
  const links = tree([
    ['a', 'b'],
    ['b', 'c'],
    ['a', 'd'],
    ['x', 'c', 'disputed'],
    ['x', 'd', 'disputed'],
    ['lone', 'other'],
  ])
  it('finds a straight line and says which end is older', () => {
    const kin = kinship(links, 'a', 'c')
    expect(kin).toMatchObject({ meet: 'a', fromA: [], disputed: 0 })
    expect(kin?.fromB.map(({ parent }) => parent)).toEqual(['b', 'a'])
    expect(kinship(links, 'c', 'a')).toMatchObject({ meet: 'a', fromB: [] })
  })
  it('takes the closest shared ancestor and counts disputed links', () => {
    expect(kinship(links, 'c', 'd')).toMatchObject({ meet: 'x', disputed: 2 })
  })
  it('can leave disputed links out', () => {
    expect(kinship(links, 'c', 'd', { skipDisputed: true })).toMatchObject({ meet: 'a', disputed: 0 })
    expect(kinship(links, 'x', 'c', { skipDisputed: true })).toBeNull()
  })
  it('prefers the better supported of two equally short lines', () => {
    const twins = tree([
      ['p', 'one', 'disputed'],
      ['p', 'two'],
      ['q', 'one'],
      ['q', 'two'],
    ])
    expect(kinship(twins, 'one', 'two')).toMatchObject({ meet: 'q', disputed: 0 })
  })
  it('returns null when nothing joins them', () => {
    expect(kinship(links, 'a', 'lone')).toBeNull()
  })
  it('stops on cyclic data', () => {
    const loop = tree([
      ['a', 'b'],
      ['b', 'a'],
    ])
    expect(kinship(loop, 'a', 'b')?.fromA.length).toBeLessThanOrEqual(1)
    expect([...ancestorDistances(loop, 'a')]).toEqual([['b', 1]])
    expect([...descendantDistances(loop, 'a')]).toEqual([['b', 1]])
  })
})

describe('settle', () => {
  it('leaves values alone when they already fit', () => {
    expect(settle([0, 30, 60], [10, 10])).toEqual([0, 30, 60])
  })
  it('shares the shift evenly when they do not', () => {
    expect(settle([50, 50, 50], [10, 10])).toEqual([40, 50, 60])
  })
})

describe('layoutGenealogy', () => {
  // The real tree, and a much larger made-up one.
  const big = tree(
    Array.from({ length: 400 }, (_, i): [string, string] => [`n${Math.floor((i * 7) % (i + 1) / 2)}`, `n${i + 1}`]).filter(([a, b]) => a !== b),
    ['alone-1', 'alone-2'],
  )
  it.each([
    ['the real data', lineage],
    ['400 links', big],
  ])('places every strain of %s, parents left of offspring, without overlap', (_, data) => {
    const layout = layoutGenealogy(data)
    expect(layout.nodes.map(({ id }) => id).sort()).toEqual(data.nodes.map(({ id }) => id).sort())
    expect(layout.edges).toHaveLength(data.edges.length)
    const at = new Map(layout.nodes.map((node) => [node.id, node]))
    expect(layout.edges.filter(({ parent, child }) => at.get(parent)!.x + at.get(parent)!.width >= at.get(child)!.x)).toEqual([])
    const clashes = layout.nodes.flatMap((a, i) =>
      layout.nodes.slice(i + 1).filter((b) => Math.abs(a.y - b.y) < 20 && a.x < b.x + b.width && b.x < a.x + a.width),
    )
    expect(clashes).toEqual([])
    for (const { x, y, width } of layout.nodes) {
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x + width).toBeLessThanOrEqual(layout.width)
      expect(y).toBeGreaterThan(0)
      expect(y).toBeLessThan(layout.height)
    }
  })
  it('puts strains without links under the tree', () => {
    const layout = layoutGenealogy(big)
    const alone = layout.nodes.filter(({ id }) => id.startsWith('alone'))
    expect(alone.every(({ y }) => y > (layout.unlinkedTop ?? Infinity))).toBe(true)
  })
  it('survives empty and cyclic data', () => {
    expect(layoutGenealogy({ nodes: [], edges: [] }).nodes).toEqual([])
    expect(
      layoutGenealogy(
        tree([
          ['a', 'b'],
          ['b', 'c'],
          ['c', 'a'],
        ]),
      ).nodes,
    ).toHaveLength(3)
  })
})

it('shortName drops only a trailing bracket', () => {
  expect(shortName('GSC (Girl Scout Cookies)')).toBe('GSC')
  expect(shortName('Skunk #1')).toBe('Skunk #1')
})
