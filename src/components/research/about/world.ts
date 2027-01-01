import type { PaperResult } from '@/lib/paperResult'
import type { Substance } from '@/lib/paperSubstance'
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
  side: Side
  /** Low certainty: the seeds are drawn faint. */
  faint: boolean
  /** How many of them got placebo, or no cannabis. They lie outermost and are thin outlines. */
  hollow?: number
  /** The outcome that was counted, where it is not the whole topic. */
  about?: string
}

/** What people were given. Terpenes tested with cannabinoids stand with cannabis, a terpene or plant oil alone stands apart. */
export type Side = 'cannabis' | 'terpene'
export const SIDES: Side[] = ['cannabis', 'terpene']
export const sideOf = (substance: Substance): Side => (substance === 'terpene' ? 'terpene' : 'cannabis')

export interface Circle {
  x: number
  y: number
  r: number
}
export type Head = Study & Circle
/** Studies with the same verdict on the same side, or all sheets of a side. Their name stands below them. */
export interface Group {
  side: Side
  result: PaperResult | 'sheets'
  /** The outcome, where a single study stands here. */
  about?: string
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
  /** How many seeds wide a sheet is. */
  sheet: number
}

/** What one reads first: what was looked for and not found, then doubts, then effects, then harm. */
export const ORDER: PaperResult[] = ['null', 'mixed', 'effect', 'measured', 'safety']

/** The order in which the studies are told: cannabis first, then by verdict, the largest first. */
export const inOrder = <T extends Pick<Study, 'side' | 'result' | 'count' | 'sheets'>>(studies: T[]): T[] =>
  [...studies].sort(
    (a, b) =>
      SIDES.indexOf(a.side) - SIDES.indexOf(b.side) ||
      ORDER.indexOf(a.result) - ORDER.indexOf(b.result) ||
      Number(a.sheets) - Number(b.sheets) ||
      b.count - a.count,
  )

/** Sheets of one side that a page tells in a list. A single one stands alone, like any other study. */
export const listed = <T extends Pick<Study, 'sheets'>>(studies: T[]): T[] => {
  const sheets = studies.filter((study) => study.sheets)
  return sheets.length > 1 ? sheets : []
}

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

export const boxOf = (circles: Circle[]) => ({
  left: Math.min(...circles.map(({ x, r }) => x - r)),
  top: Math.min(...circles.map(({ y, r }) => y - r)),
  right: Math.max(...circles.map(({ x, r }) => x + r)),
  bottom: Math.max(...circles.map(({ y, r }) => y + r)),
})

/**
 * `still`: the camera never comes closer, so sheets have to be readable next to the largest head, and the two sides move
 * together.
 */
export function buildWorld(studies: Study[], still = false): World {
  const crowd = Math.max(0, ...studies.filter(({ sheets }) => !sheets).map(({ count }) => bloomRadius(count)))
  const sheet = still ? Math.max(SHEET, crowd * 0.3) : SHEET
  const radius = ({ count, sheets }: Study) => bloomRadius(count) * (sheets ? sheet : 1)
  const largest = Math.max(...studies.map(radius))
  const sides = SIDES.map((side) => {
    const own = studies.filter((study) => study.side === side)
    // Sheets lie together, so the camera can come close enough to read them while the page lists them.
    const loose = still ? [] : listed(own)
    const clusters = [...ORDER.map((result) => own.filter((study) => study.result === result && !loose.includes(study))), loose]
      .filter((members) => members.length > 0)
      .map((members) => {
        const moves =
          members === loose
            ? rows(members.map(radius))
            : pack(
                members.map((member) => [{ x: 0, y: 0, r: radius(member) }]),
                largest * 0.05,
              )
        return centred(members.map((member, index): Head => ({ ...member, ...moves[index]!, r: radius(member) })))
      })
    return moved(clusters, pack(clusters, largest * 0.3))
  }).filter((clusters) => clusters.length > 0)
  // The two sides never mix: a wide gap lies between them, so no one reads a plant oil as cannabis.
  const placed = moved(sides, beside(sides, largest * (still ? 0.4 : 0.9))).flat()
  const heads = placed.flat()
  return {
    heads,
    groups: placed.map((members) => {
      const box = boxOf(members)
      const { side, result, about } = members[0]!
      const loose = !still && listed(members).length === members.length
      return { side, result: loose ? 'sheets' : result, ...(members.length === 1 && { about }), x: (box.left + box.right) / 2, ...box }
    }),
    box: boxOf(heads),
    sheet,
  }
}

/** In rows, like cards on a table, in the order the page lists them. */
function rows(radii: number[]): { x: number; y: number }[] {
  const across = Math.ceil(Math.sqrt(radii.length))
  const widest = Math.max(...radii)
  // The circle around a single sheet is much larger than the sheet.
  const cell = widest * (widest > SHEET * 1.5 ? 2 : 1.5)
  return radii.map((_, index) => ({ x: (index % across) * cell, y: Math.floor(index / across) * cell }))
}

const centred = (heads: Head[]): Head[] => {
  const box = boxOf(heads)
  return shift(heads, { x: -(box.left + box.right) / 2, y: -(box.top + box.bottom) / 2 })
}
const shift = (heads: Head[], by: { x: number; y: number }) => heads.map((head) => ({ ...head, x: head.x + by.x, y: head.y + by.y }))

type Nested = Head[] | Nested[]
/** Moves each part, however deep its heads lie. */
function moved<T extends Nested>(parts: T[], moves: { x: number; y: number }[]): T[] {
  const move = (part: Nested, by: { x: number; y: number }): Nested =>
    part.map((item) => (Array.isArray(item) ? move(item, by) : { ...item, x: item.x + by.x, y: item.y + by.y })) as Nested
  return parts.map((part, index) => move(part, moves[index]!) as T)
}

/** The second side stands below the first, so the picture fits a tall window and words can stand next to it. */
function beside(sides: Head[][][], gap: number): { x: number; y: number }[] {
  const boxes = sides.map((side) => boxOf(side.flat()))
  let y = 0
  return boxes.map((box) => {
    const move = { x: -(box.left + box.right) / 2, y: y - box.top }
    y += box.bottom - box.top + gap
    return move
  })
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
