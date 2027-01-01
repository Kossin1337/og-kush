/**
 * The open rings of a strain of which only the order is known are a cage, and what people say it smells like lies inside.
 * The cage has a window that always faces the visitor: a ring shrinks as it turns in front of the smells.
 * `facing` is 1 for a ring straight in front of the middle, 0 at the rim and -1 at the back.
 */
export function ringSize(facing: number): number {
  const t = Math.min(1, Math.max(0, (facing - OPEN_FROM) / (OPEN_TO - OPEN_FROM)))
  // A crumb of a ring would look like a mistake.
  return t > 0.72 ? 0 : 1 - t * t * (3 - 2 * t)
}
/** From here on a ring shrinks, and from there on it is gone. */
export const OPEN_FROM = 0.36
const OPEN_TO = 0.52
