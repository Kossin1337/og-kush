import { widthOf } from '../strains/nameSize'

/** Line height of the stacked name, in em. Its last line also needs room for what hangs below it. */
export const STACK_LINE = 0.86
const TAIL = 0.1

export const stackHeight = (lines: number, size: number) => (lines * STACK_LINE + TAIL) * size

/** Breaks a name between its words into as many lines as let it be written largest in the room there is. */
export function stackName(
  name: string,
  room: { width: number; height: number; lines: number; size?: number },
): { lines: string[]; size: number } {
  const words = name.split(' ').filter(Boolean)
  let best = { lines: [name], size: 0 }
  /** All ways to break the words from `start` on into `left` lines. */
  const split = (start: number, left: number, before: string[]): void => {
    if (left === 1) {
      const lines = [...before, words.slice(start).join(' ')]
      const size = Math.min(
        room.size ?? Infinity,
        room.width / Math.max(...lines.map(widthOf)),
        room.height / stackHeight(lines.length, 1),
      )
      if (size > best.size) best = { lines, size }
      return
    }
    for (let end = start + 1; end <= words.length - left + 1; end++)
      split(end, left - 1, [...before, words.slice(start, end).join(' ')])
  }
  for (let count = 1; count <= Math.min(room.lines, words.length); count++) split(0, count, [])
  return best
}
