import { terpeneColor } from '@/lib/terpeneColors'
import { terpeneField } from '../strains/field'
import { buildTerpeneCells, CELLS, spherePoint, type TerpeneCell } from '../three/terpeneMapping'

/** The part of a label's total that no terpene on it accounts for. */
export const UNLISTED = 'unlisted'
export const UNLISTED_NAME = 'Not listed'
/** Bare petals: the pale green of a young bud. */
export const BARE = '#eaf7cf'

export interface Part {
  id: string
  share: number
}

export const partColor = (id: string) => (id === UNLISTED ? BARE : terpeneColor(id))
export const partField = (id: string) =>
  id === UNLISTED ? { background: '#f7fcf2', color: '#06301a' } : terpeneField(id)

/** The petals of a jar. What is not listed stays at the bottom, short and without a colour, however much it is. */
export function jarCells(parts: readonly Part[]): TerpeneCell[] {
  const cells = buildTerpeneCells(parts.map(({ id, share }) => ({ id, weight: share })))
  const bare = cells.filter(({ id }) => id === UNLISTED)
  if (bare.length === 0) return cells
  return [
    ...cells.filter(({ id }) => id !== UNLISTED),
    ...bare.map((cell) => ({ ...cell, shape: 'mono' as const, length: 0.24, width: cell.width * 0.8 })),
  ].map((cell, index) => ({ ...cell, direction: spherePoint(index, CELLS) }))
}
