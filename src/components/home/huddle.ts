import { bloomRadius, seedAt } from '@/components/research/bloom'

/** People of one trial standing together, one huddle per group. Lengths are in marks. */
export interface Huddle {
  spots: [number, number][]
  width: number
  height: number
  /** Middle of each group, for its label. */
  centres: number[]
}

const GAP = 1.2

/** Centred on 0, 0. */
export function huddle(groups: number[]): Huddle {
  const radii = groups.map(bloomRadius)
  const width = radii.reduce((sum, radius) => sum + radius * 2, 0) + GAP * (groups.length - 1)
  let left = -width / 2
  const centres = radii.map((radius) => {
    const centre = left + radius
    left += radius * 2 + GAP
    return centre
  })
  return {
    spots: groups.flatMap((count, group) =>
      Array.from({ length: count }, (_, index): [number, number] => {
        const [x, y] = seedAt(index)
        return [x + centres[group]!, y]
      }),
    ),
    width,
    height: Math.max(...radii) * 2,
    centres,
  }
}
