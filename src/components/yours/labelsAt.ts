import type { TerpeneCell } from '../three/terpeneMapping'
import { fitBloom, ROOT, TILT } from '../strains/petals/fit'
import { type Part, UNLISTED } from './profile'

export interface LabelAt extends Part {
  side: -1 | 1
  /** Where the edge of the bloom is, and the label begins. */
  x: number
  y: number
}

interface Room {
  /** Side of the square the bloom is drawn in, and its middle. */
  side: number
  middle: { x: number; y: number }
  left: number
  right: number
  top: number
  bottom: number
  /** Room between the middles of two labels. */
  gap: number
  /** So many of the largest get a label, and always what is not listed. */
  most: number
  /** Width of a label. */
  width: (id: string) => number
}

/** Puts a label to the band of each terpene, left and right by turns, without one over another. */
export function labelsAt(shares: readonly Part[], cells: readonly TerpeneCell[], room: Room): LabelAt[] {
  if (cells.length === 0) return []
  const { side, middle, gap } = room
  const { unit, drop, grow } = fitBloom(cells)
  const radius = side * unit * grow
  const centre = middle.y + side * drop * grow
  const shown = shares.flatMap(({ id, share }, index): LabelAt[] => {
    if (id !== UNLISTED && index >= room.most) return []
    const own = cells.filter((cell) => cell.id === id)
    if (own.length === 0) return []
    const start = cells.findIndex((cell) => cell.id === id)
    // The band of this terpene on the gland, and its edge as seen from the front.
    const up = 1 - ((start + own.length / 2) / cells.length) * 2
    const reach = ROOT + own[0]!.length
    const way = index % 2 ? 1 : -1
    const words = room.width(id)
    const x = middle.x + way * Math.sqrt(1 - up * up) * reach * radius
    return [
      {
        id,
        share,
        side: way,
        x: Math.min(room.right - words, Math.max(room.left + words, x)),
        y: centre - up * Math.cos(TILT) * reach * radius,
      },
    ]
  })
  for (const way of [-1, 1]) {
    const list = shown.filter((label) => label.side === way).sort((a, b) => a.y - b.y)
    for (let step = 0; step < 30; step++) {
      list.forEach((label, i) => {
        const next = list[i + 1]
        const short = next ? gap - (next.y - label.y) : 0
        if (!next || short <= 0) return
        label.y -= short / 2
        next.y += short / 2
      })
      for (const label of list) label.y = Math.min(room.bottom, Math.max(room.top, label.y))
    }
  }
  return shown
}
