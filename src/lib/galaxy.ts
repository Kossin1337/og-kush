import { overlap } from './similarity'
import { measurement, percentText, terpeneLabel, terpeneWeights, type Measurement } from './strainTerpenes'
import type { Strain, Terpene } from './types'

/**
 * WHERE EVERY STRAIN STANDS IN THE GALAXY
 *
 * Each pair of strains has a wanted distance: 1 minus the overlap of their terpenes.
 * - Two lab results of the same kind use the overlap from similarity.ts, the same number the site shows elsewhere.
 * - Every other pair, such as a strain whose source gives only an order, is compared by the order of its first three
 *   terpenes. That is a weaker statement, so it pulls less, and it is never shown as a percentage.
 *
 * Stress majorization (SMACOF) then looks for places on a plane that keep those distances as well as a plane can.
 * 112 profiles do not fit on a plane without some error, so neighbours are weighted over far pairs. Then the groups of
 * one leading terpene move away from the middle as a whole, which leaves air between them, and blooms that would cover
 * each other are pushed apart. Depth says how much is known: the more lab samples, the nearer, and strains without
 * amounts float at the back. Nothing here is random: the same data always gives the same picture.
 */

/** Distance from the camera to the plane z = 0 when the whole galaxy is in view. Places are made for this view. */
export const HOME_DISTANCE = 34
/** Least distance between two bloom centres, in bloom radii, as seen from home. */
export const SPACING = 2.1
/** How far blooms float in front of the plane and behind it. */
export const FRONT = 12
export const BACK = -14
export const NEIGHBOURS = 5

const LISTED = 3
const ORDER_PULL = 0.35
/** How far groups move away from the middle: 0 leaves them, 1 doubles the way. */
const PARTING = 0.22
/** More room between blooms of two groups. */
const GAP = 0.6
/** So many names are written large. The others belong to one or two strains. */
const LARGE = 4
const WIDEST_WORD = 13
/** What it costs a name to stand where a bloom sometimes comes. */
const PATH = 20
/** The plane the names stand in. */
export const WORD_DEPTH = 4
/** How far the space leans with the pointer from one edge of the screen to the other, per unit of depth. */
export const LEAN = 0.045
/** How far a bloom floats up and down. */
export const SWAY = 0.07
/** How much nearer a bloom may come to a name than it stands, by leaning and floating. `scale` is its size from home. */
export const wanders = (scale: number) =>
  ((LEAN / 2) * Math.abs(HOME_DISTANCE - HOME_DISTANCE / scale - WORD_DEPTH) + SWAY) * scale
/** Names may stand this far outside the field of blooms. */
const ROOM = { x: 7, y: 4 }

export interface GalaxyNeighbour {
  /** Place in the list of strains. */
  index: number
  /** Overlap from 0 to 1. Null when only the order of terpenes can be compared. */
  score: number | null
  /** 0 for the same terpenes, 1 for none in common. Also set where no score can be given. */
  distance: number
  /** The same in words, short enough for a label: "84%" or "same order". */
  label: string
}

export interface GalaxyStrain {
  id: string
  name: string
  aliases: string[]
  /** Centre of the bloom. x runs right and y up. */
  position: [number, number, number]
  region: number
  kind: 'measured' | 'ranking'
  samples: number | null
  aromas: string[]
  /** Largest first. */
  terpenes: { id: string; name: string; share: number | null }[]
  near: GalaxyNeighbour[]
}

export interface GalaxyRegion {
  id: string
  name: string
  count: number
  /** Middle of its blooms, as seen from home. */
  centre: [number, number]
  /** Middle and size of its name as seen from home: `size` is the type size, `width` and `height` the box. */
  word: Word
  /** The same for the upright map, see `upright`. */
  tall: Word
}

export interface Word {
  x: number
  y: number
  size: number
  width: number
  height: number
}

export interface Galaxy {
  strains: GalaxyStrain[]
  /** Leading terpenes, the one with most strains first. */
  regions: GalaxyRegion[]
}

/** Box of a region's name in multiples of its type size. */
export type WordBox = { width: number; height: number }

const isPinene = (id: string) => id === 'pinene' || id.endsWith('-pinene')
/** For comparing orders, alpha, beta and unstated pinene count as one: the lists do not all say which one they mean. */
const comparable = (id: string) => (isPinene(id) ? 'pinene' : id)
/** Regions keep them apart, as the list of strains does. */
const regionName = (terpenes: readonly Pick<Terpene, 'id' | 'name'>[], id: string) => terpeneLabel([...terpenes], id)

/** The first three terpenes as falling weights that add up to 1, with every form of pinene as one. */
export function orderWeights(ids: readonly string[]): Map<string, number> {
  const listed = [...new Set(ids.map(comparable))].slice(0, LISTED)
  const total = (listed.length * (listed.length + 1)) / 2
  return new Map(listed.map((id, index) => [id, (listed.length - index) / total]))
}

export function orderOverlap(a: Map<string, number>, b: Map<string, number>): number {
  return [...a].reduce((sum, [id, weight]) => sum + Math.min(weight, b.get(id) ?? 0), 0)
}

function orderLabel(a: Map<string, number>, b: Map<string, number>): string {
  const [left, right] = [[...a.keys()], [...b.keys()]]
  if (left.join() === right.join()) return 'same order'
  const shared = left.filter((id) => b.has(id)).length
  return shared === left.length && shared === right.length ? 'same terpenes' : `${shared} in common`
}

interface Entry {
  strain: Strain
  measured: Measurement | null
  order: Map<string, number>
}

interface Pair {
  score: number | null
  /** 0 to 1. */
  distance: number
}

function comparePairs(entries: Entry[]): Pair[][] {
  const score = entries.map((a) => entries.map((b) => overlap(a.measured, b.measured).score))
  // The two scales differ. Pairs that have both numbers tell by how much.
  let [byScore, byOrder] = [0, 0]
  entries.forEach((a, i) =>
    entries.forEach((b, j) => {
      const known = score[i]![j]!
      if (i === j || known === null) return
      byScore += 1 - known
      byOrder += 1 - orderOverlap(a.order, b.order)
    }),
  )
  const scale = byOrder > 0 ? byScore / byOrder : 1
  return entries.map((a, i) =>
    entries.map((b, j) => {
      const known = score[i]![j]!
      return { score: known, distance: known === null ? scale * (1 - orderOverlap(a.order, b.order)) : 1 - known }
    }),
  )
}

/** Coordinates of classical scaling: the strongest `axes` directions of the double-centred squared distances. */
function classicalScaling(distance: (i: number, j: number) => number, n: number, axes: number): number[][] {
  const squared = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => distance(i, j) ** 2))
  const mean = squared.map((row) => row.reduce((sum, value) => sum + value, 0) / n)
  const grand = mean.reduce((sum, value) => sum + value, 0) / n
  const matrix = squared.map((row, i) => row.map((value, j) => -0.5 * (value - mean[i]! - mean[j]! + grand)))

  return Array.from({ length: axes }, (_, axis) => {
    let vector = Array.from({ length: n }, (_, i) => Math.sin((i + 1) * (axis + 1.7)))
    let value = 0
    for (let step = 0; step < 300; step++) {
      const next = matrix.map((row) => row.reduce((sum, entry, j) => sum + entry * vector[j]!, 0))
      value = Math.hypot(...next) || 1
      vector = next.map((entry) => entry / value)
    }
    matrix.forEach((row, i) => row.forEach((_, j) => (row[j]! -= value * vector[i]! * vector[j]!)))
    return vector.map((entry) => entry * Math.sqrt(value))
  })
}

/** Moves the points, step by step, to the best plane picture of the wanted distances. Never makes it worse. */
function majorize(x: number[], y: number[], pairs: Pair[][]): void {
  const n = x.length
  // The square of a distance has no upper pull on far pairs, so close pairs come out right first.
  const pull = pairs.map((row) =>
    row.map(({ score, distance }) => (score === null ? ORDER_PULL : 1) / (distance + 0.12) ** 1.5),
  )
  for (let step = 0; step < 500; step++) {
    for (let i = 0; i < n; i++) {
      let [sumX, sumY, total] = [0, 0, 0]
      for (let j = 0; j < n; j++) {
        if (i === j) continue
        const [dx, dy] = [x[i]! - x[j]!, y[i]! - y[j]!]
        const stretch = pairs[i]![j]!.distance / Math.max(1e-6, Math.hypot(dx, dy))
        const weight = pull[i]![j]!
        sumX += weight * (x[j]! + dx * stretch)
        sumY += weight * (y[j]! + dy * stretch)
        total += weight
      }
      x[i] = sumX / total
      y[i] = sumY / total
    }
  }
}

/** Turns the picture so that it is widest from left to right. */
function level(x: number[], y: number[]): void {
  const n = x.length
  const [cx, cy] = [x, y].map((list) => list.reduce((sum, value) => sum + value, 0) / n) as [number, number]
  let [xx, yy, xy] = [0, 0, 0]
  for (let i = 0; i < n; i++) {
    x[i]! -= cx
    y[i]! -= cy
    xx += x[i]! ** 2
    yy += y[i]! ** 2
    xy += x[i]! * y[i]!
  }
  const angle = -0.5 * Math.atan2(2 * xy, xx - yy)
  for (let i = 0; i < n; i++) {
    const [a, b] = [x[i]!, y[i]!]
    x[i] = a * Math.cos(angle) - b * Math.sin(angle)
    y[i] = a * Math.sin(angle) + b * Math.cos(angle)
  }
}

/** Pushes overlapping blooms apart, each by half, until none touch. `scale` is how large each one looks from home. */
function separate(x: number[], y: number[], scale: number[], group: number[]): void {
  const n = x.length
  for (let step = 0; step < 4000; step++) {
    let worst = 0
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        let [dx, dy] = [x[j]! - x[i]!, y[j]! - y[i]!]
        let length = Math.hypot(dx, dy)
        const wanted = (SPACING * (scale[i]! + scale[j]!)) / 2 + (group[i] === group[j] ? 0 : GAP)
        if (length >= wanted) continue
        // Equal profiles start on one point. A turn of their own sends them apart.
        if (length < 1e-4) [dx, dy, length] = [Math.cos(i * 2.4 + j), Math.sin(i * 2.4 + j), 1]
        const gap = wanted - Math.hypot(x[j]! - x[i]!, y[j]! - y[i]!)
        worst = Math.max(worst, gap)
        const push = (0.5 * gap) / length
        x[i]! -= dx * push
        y[i]! -= dy * push
        x[j]! += dx * push
        y[j]! += dy * push
      }
    }
    if (worst < 1e-3) return
  }
}

interface Disc {
  x: number
  y: number
  radius: number
  region: number
}

/** Finds each name the spot next to its own blooms where no bloom covers it and no other name stands. */
function placeWords(regions: { count: number; box: WordBox }[], discs: Disc[], narrow: boolean): Word[] {
  const placed: Word[] = []
  const edge = (pick: (disc: Disc) => number) => Math.max(...discs.map((disc) => Math.abs(pick(disc)) + disc.radius))
  const [right, top] = [edge(({ x }) => x), edge(({ y }) => y)]
  regions.forEach(({ count, box }, region) => {
    const large = Math.min(1.7 + 0.36 * Math.sqrt(count), WIDEST_WORD / box.width) * (narrow ? 0.8 : 1)
    // A small name may be a little smaller where that lets it stand right at its bloom.
    const sizes = region < LARGE ? [large] : narrow ? [1.25, 1.15] : [1.25, 1.1, 1, 0.9]
    const own = discs.filter((disc) => disc.region === region)
    // Small names stand close to their blooms, where the gaps are narrow. Large ones look everywhere, in larger steps.
    const step = region < LARGE ? 0.5 : 0.125
    const span = (pick: (disc: Disc) => number, end: number) =>
      region < LARGE
        ? [-end, end]
        : [Math.max(-end, Math.min(...own.map(pick)) - 7), Math.min(end, Math.max(...own.map(pick)) + 7)]
    const [[fromX, toX], [fromY, toY]] = [span(({ x }) => x, right + ROOM.x), span(({ y }) => y, top + ROOM.y)] as [
      [number, number],
      [number, number],
    ]
    let best = { x: 0, y: 0, size: sizes[0]!, cost: Infinity }
    for (const size of sizes) {
      const [width, height] = [box.width * size, box.height * size]
      for (let x = fromX; x <= toX; x += step) {
        for (let y = fromY; y <= toY; y += step) {
          // Room is dear at the sides of an upright screen, and above and below on a wide one.
          const outside =
            Math.max(0, Math.abs(x) + width / 2 - right) * (narrow ? 5 : 0.8) +
            Math.max(0, Math.abs(y) + height / 2 - top) * (narrow ? 0.5 : 1.8)
          const overWords = placed.some(
            (other) =>
              Math.abs(other.x - x) < (other.width + width) / 2 + 0.8 &&
              Math.abs(other.y - y) < (other.height + height) / 2 + 0.5,
          )
          // Measured from the edge of the name, so long names do not count as far away.
          const gap = (disc: Disc) =>
            Math.hypot(Math.max(0, Math.abs(disc.x - x) - width / 2), Math.max(0, Math.abs(disc.y - y) - height / 2)) -
            disc.radius
          const away = own.map(gap)
          const nearest = Math.min(...away)
          const least =
            Math.max(0, nearest) * 2.5 +
            away.reduce((sum, value) => sum + value, 0) / own.length +
            outside +
            (sizes[0]! - size) * 9 +
            (overWords ? 200 : 0)
          // Most places are too far away, whatever stands there.
          if (least >= best.cost) continue
          const gaps = discs.map(gap)
          // A bloom is round, so a name may come close to its corner, but never under it, and not into its way either.
          const covered = gaps.reduce((sum, value, at) => {
            const short = wanders(discs[at]!.radius) - value
            return sum + (value < 0.02 ? 100 : Math.max(0, short) * PATH)
          }, 0)
          // A name next to the blooms of another group would name the wrong ones.
          const strange = gaps.filter((value, at) => discs[at]!.region !== region && value < nearest).length
          const cost = least + covered + Math.min(strange, 4) * 2
          if (cost < best.cost) best = { x, y, size, cost }
        }
      }
    }
    const { x, y, size } = best
    placed.push({
      x: round(x),
      y: round(y),
      size: round(size),
      width: round(box.width * size),
      height: round(box.height * size),
    })
  })
  return placed
}

const neighboursOf = (at: number, entries: Entry[], pairs: Pair[][]): GalaxyNeighbour[] => {
  const byCloseness = (list: number[]) =>
    list
      .sort(
        (a, b) =>
          pairs[at]![a]!.distance - pairs[at]![b]!.distance ||
          entries[a]!.strain.name.localeCompare(entries[b]!.strain.name, 'en'),
      )
      .slice(0, NEIGHBOURS)
  const others = entries.map((_, index) => index).filter((index) => index !== at)
  const scored = others.filter((index) => pairs[at]![index]!.score !== null)
  if (scored.length > 0) {
    return byCloseness(scored).map((index) => {
      const score = pairs[at]![index]!.score!
      return { index, score, distance: round(1 - score), label: percentText(score) }
    })
  }
  // Lists are compared with lists. A lab result without any comparable one is compared with all.
  const lists = others.filter((index) => entries[index]!.measured === null)
  return byCloseness(entries[at]!.measured ? others : lists).map((index) => ({
    index,
    score: null,
    distance: round(1 - orderOverlap(entries[at]!.order, entries[index]!.order)),
    label: orderLabel(entries[at]!.order, entries[index]!.order),
  }))
}

export function buildGalaxy(
  strains: readonly Strain[],
  terpenes: readonly Pick<Terpene, 'id' | 'name'>[],
  boxes: Record<string, WordBox> = {},
): Galaxy {
  const names = [...terpenes]
  const entries: Entry[] = strains.flatMap((strain) => {
    const data = terpeneWeights(strain)
    if (!data) return []
    return [{ strain, measured: measurement(strain), order: orderWeights(data.weights.map(({ id }) => id)) }]
  })
  const n = entries.length
  const pairs = comparePairs(entries)
  const [x, y, depth] = classicalScaling((i, j) => pairs[i]![j]!.distance, n, 3) as [number[], number[], number[]]
  majorize(x, y, pairs)
  level(x, y)

  const lead = entries.map(({ strain }) => terpeneWeights(strain)!.weights[0]!.id)
  const counts = new Map<string, number>()
  for (const id of lead) counts.set(id, (counts.get(id) ?? 0) + 1)
  const regionIds = [...counts.keys()].sort((a, b) => counts.get(b)! - counts.get(a)! || (a < b ? -1 : 1))
  const group = lead.map((id) => regionIds.indexOf(id))

  // Nearest are the strains most is known about. Equal ones take turns by the third direction of the data.
  const known = entries.map(({ measured }) => (measured ? (measured.n ?? 0) : -1))
  const rank = depth.map((_, index) => index).sort((a, b) => known[a]! - known[b]! || depth[a]! - depth[b]!)
  const z = new Array<number>(n)
  rank.forEach((index, place) => (z[index] = BACK + ((FRONT - BACK) * place) / Math.max(1, n - 1)))
  const scale = z.map((value) => HOME_DISTANCE / (HOME_DISTANCE - value))

  // As large as it can be drawn while the blooms take about two fifths of the space.
  const spreadOf = (list: number[]) => Math.sqrt(list.reduce((sum, value) => sum + value ** 2, 0) / n) || 1
  const size = Math.sqrt((n * SPACING ** 2) / (spreadOf(x) * spreadOf(y) * 16)) * 0.9
  for (let i = 0; i < n; i++) {
    x[i]! *= size
    y[i]! *= size
  }
  regionIds.forEach((_, region) => {
    const members = group.flatMap((other, i) => (other === region ? [i] : []))
    for (const list of [x, y]) {
      const shift = PARTING * (members.reduce((sum, i) => sum + list[i]!, 0) / members.length)
      for (const i of members) list[i]! += shift
    }
  })
  separate(x, y, scale, group)
  const middle = (list: number[]) => (Math.min(...list) + Math.max(...list)) / 2
  const [mx, my] = [middle(x), middle(y)]

  const average = (list: number[]) => list.reduce((sum, value) => sum + value, 0) / list.length

  const wordings = regionIds.map((id) => ({
    count: counts.get(id)!,
    box: boxes[id] ?? { width: id.length * 0.55, height: 1 },
  }))
  const discs = entries.map((_, i) => ({ x: x[i]! - mx, y: y[i]! - my, radius: scale[i]!, region: group[i]! }))
  const words = placeWords(wordings, discs, false)
  const tallWords = placeWords(
    wordings,
    discs.map((disc) => ({ ...disc, x: disc.y, y: -disc.x })),
    true,
  )

  return {
    strains: entries.map(({ strain, measured }, i) => ({
      id: strain.id,
      name: strain.name,
      aliases: strain.aliases,
      // Seen from home, the bloom stands exactly where the plane picture puts it.
      position: [round((x[i]! - mx) / scale[i]!), round((y[i]! - my) / scale[i]!), round(z[i]!)],
      region: group[i]!,
      kind: measured ? 'measured' : 'ranking',
      samples: measured?.n ?? null,
      aromas: strain.aromas ?? [],
      terpenes: (measured?.readings ?? terpeneWeights(strain)!.weights.map(({ id }) => ({ id, share: null }))).map(
        ({ id, share }) => ({ id, share: share && round(share), name: terpeneLabel(names, id) }),
      ),
      near: neighboursOf(i, entries, pairs),
    })),
    regions: regionIds.map((id, region) => {
      const members = group.flatMap((other, i) => (other === region ? [i] : []))
      return {
        id,
        name: regionName(names, id),
        count: members.length,
        centre: [round(average(members.map((i) => x[i]! - mx))), round(average(members.map((i) => y[i]! - my)))],
        word: words[region]!,
        tall: tallWords[region]!,
      }
    }),
  }
}

/** The same map turned by a quarter, for screens taller than wide. No distance changes. */
export const upright = ({ strains, regions }: Galaxy): Galaxy => ({
  strains: strains.map((strain) => {
    const [x, y, z] = strain.position
    return { ...strain, position: [y, -x, z] }
  }),
  regions: regions.map((region) => ({
    ...region,
    centre: [region.centre[1], -region.centre[0]],
    word: region.tall,
    tall: region.word,
  })),
})

const round = (value: number): number => Math.round(value * 1000) / 1000

/**
 * The strain to go to with an arrow key: near, and as straight ahead as possible. `direction` is a unit vector.
 * Null when nothing lies that way.
 */
export function strainTowards(
  strains: readonly Pick<GalaxyStrain, 'position'>[],
  from: number,
  direction: readonly [number, number],
  allowed: (index: number) => boolean = () => true,
): number | null {
  // As seen from home: what stands nearer also looks further out.
  const seen = ([x, y, z]: GalaxyStrain['position']) => {
    const scale = HOME_DISTANCE / (HOME_DISTANCE - z)
    return [x * scale, y * scale] as const
  }
  const [x, y] = seen(strains[from]!.position)
  let best: number | null = null
  let least = Infinity
  strains.forEach(({ position }, index) => {
    if (index === from || !allowed(index)) return
    const [px, py] = seen(position)
    const [dx, dy] = [px - x, py - y]
    const ahead = dx * direction[0] + dy * direction[1]
    const aside = Math.abs(dx * direction[1] - dy * direction[0])
    if (ahead <= 0 || aside > ahead * 1.2) return
    const cost = ahead + aside * 1.6
    if (cost < least) [best, least] = [index, cost]
  })
  return best
}
