/**
 * Two blooms put into one. Of every terpene, the smaller of the two counts goes into the joint bloom and the rest stays
 * with the strain that has more of it. A full bloom has CELLS petals, so the covered part of the joint one is the overlap.
 */
import { allotCells, CELLS, isSesquiterpene, spherePoint, type TerpeneCell } from '../../three/terpeneMapping'

export interface Part {
  id: string
  /** Share in the first and in the second strain. */
  shares: [number, number]
}

export type Destination =
  | { kind: 'joint'; slot: number }
  | { kind: 'rest'; id: string; order: number }
  /** Only one lab looked for this terpene, so it is not compared. */
  | { kind: 'out' }

export interface Joint {
  cells: TerpeneCell[]
  /** For every petal of each bloom, where it goes. */
  ways: [Destination[], Destination[]]
  /** Petals left over per terpene. */
  rest: [Map<string, number>, Map<string, number>]
}

/** Petal length and width, as in a measured bloom. */
const lengthOf = (share: number) => 0.18 + 0.67 * Math.min(1, share / 0.5)
const SPACING = Math.sqrt((4 * Math.PI) / CELLS)

const countsOf = (parts: readonly Part[], side: 0 | 1): Map<string, number> => {
  const listed = parts.filter(({ shares }) => shares[side] > 0).map(({ id, shares }) => ({ id, share: shares[side] }))
  const counts = allotCells(listed, CELLS)
  return new Map(listed.map(({ id }, index) => [id, counts[index]!]))
}

export function joinBlooms(parts: readonly Part[], blooms: [readonly TerpeneCell[], readonly TerpeneCell[]]): Joint {
  const counts = [countsOf(parts, 0), countsOf(parts, 1)] as const
  const cells: TerpeneCell[] = []
  const slots = new Map<string, number[]>()
  for (const { id, shares } of parts) {
    const common = Math.min(counts[0].get(id) ?? 0, counts[1].get(id) ?? 0)
    const length = lengthOf(Math.min(...shares))
    for (let i = 0; i < common; i++) {
      slots.set(id, [...(slots.get(id) ?? []), cells.length])
      cells.push({
        id,
        shape: isSesquiterpene(id) ? 'sesqui' : 'mono',
        direction: spherePoint(cells.length, CELLS),
        length,
        width: SPACING * 0.56 * (1 + length * 0.45),
      })
    }
  }
  const rest: Joint['rest'] = [new Map(), new Map()]
  const tested = new Set(parts.map(({ id }) => id))
  const waysOf = (side: 0 | 1): Destination[] => {
    const seen = new Map<string, number>()
    return blooms[side].map(({ id }) => {
      if (!tested.has(id)) return { kind: 'out' }
      const index = seen.get(id) ?? 0
      seen.set(id, index + 1)
      const slot = slots.get(id)?.[index]
      if (slot !== undefined) return { kind: 'joint', slot }
      const order = rest[side].get(id) ?? 0
      rest[side].set(id, order + 1)
      return { kind: 'rest', id, order }
    })
  }
  return { cells, ways: [waysOf(0), waysOf(1)], rest }
}
