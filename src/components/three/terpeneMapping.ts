/**
 * Terpene data -> form. Pure logic, no React and no WebGL.
 *
 * WHAT THE FORM MEANS
 * Terpenes are made in the round gland head of a trichome, so the form is one
 * enlarged gland head, covered in cells.
 *
 *  - Colour: which terpene (terpeneColors.ts, same as legends and charts).
 *  - Number of cells: its share. CELLS cells stand for 100 % of the reported
 *    terpenes. Cells are spread evenly over a sphere, where the height of a band
 *    is proportional to its area (Archimedes), so the form also reads like a
 *    stacked bar from top (largest) to bottom (smallest).
 *  - Length of a cell: the same share again, as emphasis. One dominant terpene
 *    gives a crowned form, an even mix gives a round one.
 *  - Shape of a cell: chemistry. Two-sided petals = monoterpenes (two isoprene
 *    units, C10); three-sided = sesquiterpenes (three units, C15).
 *
 * RANKED DATA (order known, amounts not published)
 * Weights are ignored; only the array order counts. Every terpene gets the same
 * number of cells and the length drops by one equal step per place. Cells are
 * open rings instead of solid bodies and the bands are separated by gaps, so the
 * form cannot be mistaken for a measured one.
 */
import { GOLDEN_ANGLE } from './random'

export interface TerpeneWeight {
  id: string
  weight: number
}

export interface TerpeneShare {
  id: string
  /** 0..1, sums to 1. For ranked data this is an equal slice, not a measurement. */
  share: number
}

export type CellShape = 'mono' | 'sesqui' | 'ring'

export interface TerpeneCell {
  id: string
  shape: CellShape
  /** Unit direction from the centre of the gland. */
  direction: [number, number, number]
  /** Cell length in units of the gland radius. */
  length: number
  /** Cell width in units of the gland radius. */
  width: number
}

export const CELLS = 260
export const RANKED_CELLS = 150
const MIN_LENGTH = 0.18
const MAX_LENGTH = 0.85
/** Share at which a cell reaches full length. */
const FULL_SHARE = 0.5
/** Part of each ranked band left empty as a gap. */
const RANKED_GAP = 0.2

/** C15 terpenes and terpenoids in terpeneColors.ts. Everything else there is C10. */
const SESQUITERPENES = new Set(['beta-caryophyllene', 'humulene', 'bisabolol', 'nerolidol', 'guaiol', 'farnesene', 'selina-3-7-11-diene'])

export const isSesquiterpene = (id: string): boolean => SESQUITERPENES.has(id)

/** Cleans, merges, normalises and sorts measured weights: largest first, ties by id. */
export function normalizeWeights(weights: readonly TerpeneWeight[]): TerpeneShare[] {
  const sums = new Map<string, number>()
  for (const { id, weight } of weights) {
    if (Number.isFinite(weight) && weight > 0) sums.set(id, (sums.get(id) ?? 0) + weight)
  }
  const total = [...sums.values()].reduce((a, b) => a + b, 0)
  if (!(total > 0) || !Number.isFinite(total)) return []
  return [...sums]
    .map(([id, weight]) => ({ id, share: weight / total }))
    .sort((a, b) => b.share - a.share || (a.id < b.id ? -1 : 1))
}

/** Ranked data: keeps the given order and ignores the weights. */
export function rankShares(weights: readonly TerpeneWeight[]): TerpeneShare[] {
  const ids = [...new Set(weights.map((w) => w.id))]
  return ids.map((id) => ({ id, share: 1 / ids.length }))
}

/** Splits `total` cells by share (largest remainder). Every terpene keeps at least one cell. */
export function allotCells(shares: readonly TerpeneShare[], total: number): number[] {
  if (shares.length === 0) return []
  const exact = shares.map((s) => s.share * total)
  const counts = exact.map((x) => Math.max(1, Math.floor(x)))
  let left = total - counts.reduce((a, b) => a + b, 0)
  const byRemainder = exact.map((x, i) => ({ i, rest: x - Math.floor(x) })).sort((a, b) => b.rest - a.rest || a.i - b.i)
  for (let k = 0; left > 0; k++, left--) {
    const slot = byRemainder[k % byRemainder.length]!.i
    counts[slot] = counts[slot]! + 1
  }
  while (left < 0) {
    const largest = counts.indexOf(Math.max(...counts))
    if (counts[largest]! <= 1) break
    counts[largest] = counts[largest]! - 1
    left++
  }
  return counts
}

/** Evenly spread directions on a sphere, index 0 at the top. */
export function spherePoint(i: number, total: number): [number, number, number] {
  const y = 1 - ((i + 0.5) / total) * 2
  const r = Math.sqrt(Math.max(0, 1 - y * y))
  const a = i * GOLDEN_ANGLE
  return [Math.cos(a) * r, y, Math.sin(a) * r]
}

export function buildTerpeneCells(weights: readonly TerpeneWeight[], ranked = false): TerpeneCell[] {
  const shares = ranked ? rankShares(weights) : normalizeWeights(weights)
  if (shares.length === 0) return []
  const total = ranked ? RANKED_CELLS : CELLS
  const counts = allotCells(shares, total)
  const spacing = Math.sqrt((4 * Math.PI) / total)
  const cells: TerpeneCell[] = []
  let index = 0
  shares.forEach(({ id, share }, place) => {
    const count = counts[place]!
    const step = shares.length > 1 ? 1 - place / (shares.length - 1) : 1
    const strength = ranked ? step : Math.min(1, share / FULL_SHARE)
    const length = ranked ? 0.12 + step * 0.55 : MIN_LENGTH + (MAX_LENGTH - MIN_LENGTH) * strength
    const shape: CellShape = ranked ? 'ring' : isSesquiterpene(id) ? 'sesqui' : 'mono'
    const shown = ranked && shares.length > 1 ? Math.max(1, Math.round(count * (1 - RANKED_GAP))) : count
    for (let i = 0; i < count; i++, index++) {
      if (i >= shown) continue
      cells.push({ id, shape, direction: spherePoint(index, total), length, width: spacing * (ranked ? 0.48 : 0.56 * (1 + length * 0.45)) })
    }
  })
  return cells
}

const readable = (id: string): string => id.replace(/-/g, ' ')

/** Text version of the form for screen readers. */
export function describeTerpenes(weights: readonly TerpeneWeight[], ranked = false, smells: readonly string[] = []): string {
  if (ranked) {
    const names = rankShares(weights).map((s) => readable(s.id))
    const inside = smells.length ? `. Inside, what people say it smells like: ${smells.join(', ')}` : ''
    return names.length ? `Terpenes in order, amounts not published: ${names.join(', ')}${inside}` : ''
  }
  const parts = normalizeWeights(weights).map((s) => {
    const percent = Math.round(s.share * 100)
    return `${readable(s.id)} ${percent < 1 ? 'under 1' : percent}%`
  })
  return parts.length ? `Share of reported terpenes: ${parts.join(', ')}` : ''
}
