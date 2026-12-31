export interface MapPoint {
  id: string
  x: number
  y: number
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

/**
 * Fans out points that would sit on top of each other (ten strains share Amsterdam).
 * Members of a cluster go on a small spiral around the shared place; lone points stay exact.
 */
export function spreadPoints(points: MapPoint[], minDistance = 6, step = 7): MapPoint[] {
  const clusters: MapPoint[][] = []
  for (const point of points) {
    const home = clusters.find(([first]) => first && Math.hypot(first.x - point.x, first.y - point.y) < minDistance)
    if (home) home.push(point)
    else clusters.push([point])
  }
  return clusters.flatMap((cluster) =>
    cluster.map((point, index) => {
      const anchor = cluster[0] ?? point
      const radius = step * Math.sqrt(index)
      return {
        id: point.id,
        x: anchor.x + radius * Math.cos(index * GOLDEN_ANGLE),
        y: anchor.y + radius * Math.sin(index * GOLDEN_ANGLE),
      }
    }),
  )
}

export interface Cluster {
  /** Stable while its members stay the same. */
  key: string
  x: number
  y: number
  ids: string[]
  /** Largest distance between two members, in the units of the input. 0 means one shared place. */
  extent: number
}

/** Groups points that sit closer than `distance`, around the average of their members. */
export function clusterPoints(points: MapPoint[], distance: number): Cluster[] {
  let groups = points.map((point) => ({ x: point.x, y: point.y, members: [point] }))
  // Merging moves the centre, so repeat until nothing touches.
  for (let merged = true; merged; ) {
    merged = false
    const next: typeof groups = []
    for (const group of groups) {
      const home = next.find(({ x, y }) => Math.hypot(x - group.x, y - group.y) < distance)
      if (home) {
        home.members.push(...group.members)
        home.x = home.members.reduce((sum, { x }) => sum + x, 0) / home.members.length
        home.y = home.members.reduce((sum, { y }) => sum + y, 0) / home.members.length
        merged = true
      } else next.push(group)
    }
    groups = next
  }
  return groups.map(({ x, y, members }) => ({
    key: members.map(({ id }) => id).sort().join('+'),
    x,
    y,
    ids: members.map(({ id }) => id),
    extent: Math.max(...members.flatMap((a) => members.map((b) => Math.hypot(a.x - b.x, a.y - b.y)))),
  }))
}

export interface LabelRequest {
  id: string
  /** The pin, and how much room it takes. */
  x: number
  y: number
  radius: number
  width: number
  height: number
}

export interface Box {
  x: number
  y: number
  width: number
  height: number
}

/** Width of a line of body text, from rough letter shapes. Works on the server and before fonts load. */
export const textWidth = (text: string, fontSize: number): number =>
  [...text].reduce((sum, letter) => {
    if (/[mwMW@%]/.test(letter)) return sum + 0.86
    if (/[ilI.,'|:;!() jtfr-]/.test(letter)) return sum + 0.32
    return sum + (/[A-Z&#]/.test(letter) ? 0.68 : 0.555)
  }, 0) * fontSize

const overlaps = (a: Box, b: Box) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height

/**
 * Finds a free spot beside each pin: right, left, above, below, then the corners.
 * Earlier requests win; a label with no free spot inside `frame` is left out.
 * `others` are pins without a label, which must not be covered either.
 */
export function placeLabels(requests: LabelRequest[], frame: Box, others: Omit<LabelRequest, 'width' | 'height'>[] = [], gap = 6): Map<string, Box> {
  const pins = [...requests, ...others].map(({ id, x, y, radius }) => ({ id, x: x - radius, y: y - radius, width: radius * 2, height: radius * 2 }))
  const placed = new Map<string, Box>()
  for (const { id, x, y, radius, width, height } of requests) {
    const near = radius + gap
    const corner = near * 0.7
    const spots: [number, number][] = [
      [x + near, y - height / 2],
      [x - near - width, y - height / 2],
      [x - width / 2, y - near - height],
      [x - width / 2, y + near],
      [x + corner, y - corner - height],
      [x + corner, y + corner],
      [x - corner - width, y - corner - height],
      [x - corner - width, y + corner],
    ]
    const box = spots
      .map(([left, top]) => ({ x: left, y: top, width, height }))
      .find(
        (spot) =>
          spot.x >= frame.x &&
          spot.y >= frame.y &&
          spot.x + width <= frame.x + frame.width &&
          spot.y + height <= frame.y + frame.height &&
          ![...placed.values()].some((other) => overlaps(spot, other)) &&
          !pins.some((pin) => pin.id !== id && overlaps(spot, pin)),
      )
    if (box) placed.set(id, box)
  }
  return placed
}
