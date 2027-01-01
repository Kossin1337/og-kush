import type { PaperResult } from '@/lib/paperResult'
import { bloomRadius } from '../bloom'

/**
 * All studies of one topic as flower heads on one plane, one seed per person, every seed the same size. So a head with
 * 5,000 people really is that much larger than one with 20. The camera flies over this plane. Lengths are in seeds.
 */

/** A sheet stands for a whole study where the number of people is not known. It is this many seeds wide. */
export const SHEET = 3.2

export interface Study {
  id: string
  result: PaperResult
  count: number
  /** Each mark is a study, not a person. */
  sheets: boolean
}

export interface Circle {
  x: number
  y: number
  r: number
}
export type Head = Study & Circle
/** Studies with the same verdict. Their name stands below them. */
export interface Group {
  result: PaperResult
  count: number
  x: number
  left: number
  right: number
  top: number
  bottom: number
}

export interface World {
  heads: Head[]
  groups: Group[]
  box: { left: number; top: number; right: number; bottom: number }
}

/** What one reads first: what was looked for and not found, then doubts, then effects, then harm. */
export const ORDER: PaperResult[] = ['null', 'mixed', 'effect', 'measured', 'safety']

/** The order in which the studies are told: by verdict, the largest first. */
export const inOrder = <T extends Pick<Study, 'result' | 'count' | 'sheets'>>(studies: T[]): T[] =>
  [...studies].sort(
    (a, b) => ORDER.indexOf(a.result) - ORDER.indexOf(b.result) || Number(a.sheets) - Number(b.sheets) || b.count - a.count,
  )

type Cluster = Circle[]

/**
 * Places clusters of circles next to each other without overlap, the largest in the middle. Small ones slip into the
 * corners between large ones. Returns how far to move each cluster.
 */
export function pack(clusters: Cluster[], gap: number): { x: number; y: number }[] {
  const size = (cluster: Cluster) => Math.max(...cluster.map(({ x, y, r }) => Math.hypot(x, y) + r))
  const order = clusters.map((_, index) => index).sort((a, b) => size(clusters[b]!) - size(clusters[a]!))
  const moves = clusters.map(() => ({ x: 0, y: 0 }))
  const placed: Circle[] = []
  for (const index of order) {
    const cluster = clusters[index]!
    let best = { x: 0, y: 0 }
    let cost = placed.length === 0 ? 0 : Infinity
    for (const near of placed) {
      for (const own of cluster) {
        const reach = near.r + own.r + gap
        for (let step = 0; step < 72; step++) {
          const angle = (step / 72) * Math.PI * 2
          const x = near.x + Math.cos(angle) * reach - own.x
          const y = near.y + Math.sin(angle) * reach - own.y
          const away = Math.max(...cluster.map((circle) => Math.hypot(circle.x + x, circle.y + y) + circle.r))
          if (away >= cost) continue
          const hits = cluster.some((a) => placed.some((b) => Math.hypot(a.x + x - b.x, a.y + y - b.y) < a.r + b.r + gap - 1e-6))
          if (hits) continue
          best = { x, y }
          cost = away
        }
      }
    }
    moves[index] = best
    placed.push(...cluster.map((circle) => ({ x: circle.x + best.x, y: circle.y + best.y, r: circle.r })))
  }
  return moves
}

const boxOf = (circles: Circle[]) => ({
  left: Math.min(...circles.map(({ x, r }) => x - r)),
  top: Math.min(...circles.map(({ y, r }) => y - r)),
  right: Math.max(...circles.map(({ x, r }) => x + r)),
  bottom: Math.max(...circles.map(({ y, r }) => y + r)),
})

export function buildWorld(studies: Study[]): World {
  const radius = ({ count, sheets }: Study) => bloomRadius(count) * (sheets ? SHEET : 1)
  const largest = Math.max(...studies.map(radius))
  const clusters = ORDER.map((result) => studies.filter((study) => study.result === result))
    .filter((members) => members.length > 0)
    .map((members) => {
      const moves = pack(
        members.map((member) => [{ x: 0, y: 0, r: radius(member) }]),
        largest * 0.05,
      )
      const heads: Head[] = members.map((member, index) => ({ ...member, ...moves[index]!, r: radius(member) }))
      const box = boxOf(heads)
      const x = (box.left + box.right) / 2
      const y = (box.top + box.bottom) / 2
      return heads.map((head) => ({ ...head, x: head.x - x, y: head.y - y }))
    })
  const moves = pack(clusters, largest * 0.3)
  const placed = clusters.map((heads, index) =>
    heads.map((head) => ({ ...head, x: head.x + moves[index]!.x, y: head.y + moves[index]!.y })),
  )
  const heads = placed.flat()
  return {
    heads,
    groups: placed.map((members) => {
      const box = boxOf(members)
      return { result: members[0]!.result, count: members.length, x: (box.left + box.right) / 2, ...box }
    }),
    box: boxOf(heads),
  }
}

/** Where the camera is: the middle of the picture, and how many seeds fit across its shorter side. */
export interface View {
  x: number
  y: number
  across: number
}

/**
 * The smooth way from one view to another: out, over and in again, as van Wijk and Nuij describe it in "Smooth and
 * efficient zooming and panning" (2003). `t` runs from 0 to 1.
 */
export function flight(from: View, to: View): (t: number) => View {
  const rho = 1.25
  const [dx, dy] = [to.x - from.x, to.y - from.y]
  const distance = Math.hypot(dx, dy)
  if (distance < 1e-6) {
    const length = Math.log(to.across / from.across)
    return (t) => ({ x: to.x, y: to.y, across: from.across * Math.exp(length * t) })
  }
  const turn = (across: number, sign: 1 | -1) => {
    const b = (to.across ** 2 - from.across ** 2 + sign * rho ** 4 * distance ** 2) / (2 * across * rho ** 2 * distance)
    return Math.log(Math.sqrt(b * b + 1) - b)
  }
  const start = turn(from.across, 1)
  const length = (turn(to.across, -1) - start) / rho
  return (t) => {
    if (t <= 0) return from
    if (t >= 1) return to
    const s = rho * t * length
    const along = (from.across / (rho ** 2 * distance)) * (Math.cosh(start) * Math.tanh(s + start) - Math.sinh(start))
    return { x: from.x + along * dx, y: from.y + along * dy, across: (from.across * Math.cosh(start)) / Math.cosh(s + start) }
  }
}
