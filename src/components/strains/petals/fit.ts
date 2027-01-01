import type { TerpeneCell } from '../../three/terpeneMapping'

/** While the labels are open, the bloom makes room: from this width of its box on, by this much, and up by this part of it. */
export const ROOMY = 620
export const READING_SCALE = 0.72
export const READING_LIFT = 0.05

/** We look at every bloom slightly from above, as in the stills. */
export const TILT = 0.2307
/** Where petals are rooted, in gland radii. */
export const ROOT = 0.93

const reach = (cell: TerpeneCell) => (cell.shape === 'ring' ? 1 + cell.length + cell.width : ROOT + cell.length)

/** The part of its box that a drawn bloom takes, the same as the still it replaces. */
export const FILL = 0.75

export interface Fit {
  /** Pixels of gland radius per pixel of box side. */
  unit: number
  /** How far the gland sits below the middle of the box, per pixel of box side. Crowned blooms reach further up. */
  drop: number
  /** Most blooms are wider than tall. This much larger, they fill the height as well. */
  grow: number
}

const MAX_GROW = 1.24

/** Makes every bloom fill its box equally, whatever the length of its petals. */
export function fitBloom(cells: readonly TerpeneCell[]): Fit {
  let [top, bottom, wide] = [1, -1, 1]
  for (const cell of cells) {
    const [x, y, z] = cell.direction
    const r = reach(cell)
    const around = Math.hypot(x, z) * r
    top = Math.max(top, y * r * Math.cos(TILT) + around * Math.sin(TILT) * 0.4)
    bottom = Math.min(bottom, y * r * Math.cos(TILT) - around * Math.sin(TILT) * 0.4)
    wide = Math.max(wide, around)
  }
  const unit = FILL / Math.max(wide * 2, top - bottom)
  const grow = Math.min(MAX_GROW, Math.max(1, (wide * 2) / (top - bottom)))
  return { unit, drop: ((top + bottom) / 2) * unit, grow }
}
