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

export interface Sprout {
  id: string
  /** The place on the map it belongs to. */
  x: number
  y: number
  width: number
  height: number
  /** Starts under its place instead of above it. */
  below?: boolean
}

const PIN_ROOM = 12
const ROUNDS = 400
/** After this many rounds only the boxes matter: covering a pin is better than covering another picture. */
const PIN_ROUNDS = 200

/**
 * Finds room for pictures and labels around the places they belong to. Strains that share a place fan out above it,
 * then everything that overlaps is pushed apart and kept inside `frame`. Gives the centre of each box.
 */
export function growSprouts(sprouts: Sprout[], frame: Box, gap = 6): Map<string, { x: number; y: number }> {
  const groups: Sprout[][] = []
  for (const sprout of sprouts.filter(({ below }) => !below)) {
    const home = groups.find(([first]) => first && Math.hypot(first.x - sprout.x, first.y - sprout.y) < 40)
    if (home) home.push(sprout)
    else groups.push([sprout])
  }
  const boxes = sprouts.map((sprout) => {
    const group = groups.find((members) => members.includes(sprout)) ?? [sprout]
    const turn = (group.indexOf(sprout) - (group.length - 1) / 2) * Math.min(1.1, 4 / group.length)
    const angle = sprout.below ? Math.PI / 2 : turn - Math.PI / 2
    const reach = PIN_ROOM + 10 + sprout.height / 2 + (group.length > 1 ? sprout.width * 0.35 : 0)
    return { ...sprout, cx: sprout.x + Math.cos(angle) * reach, cy: sprout.y + Math.sin(angle) * reach }
  })
  const keepIn = (box: (typeof boxes)[number]) => {
    box.cx = Math.min(frame.x + frame.width - box.width / 2, Math.max(frame.x + box.width / 2, box.cx))
    box.cy = Math.min(frame.y + frame.height - box.height / 2, Math.max(frame.y + box.height / 2, box.cy))
  }
  for (let round = 0; round < ROUNDS; round++) {
    let touched = false
    boxes.forEach((a, i) => {
      for (const b of boxes.slice(i + 1)) {
        const x = (a.width + b.width) / 2 + gap - Math.abs(a.cx - b.cx)
        const y = (a.height + b.height) / 2 + gap - Math.abs(a.cy - b.cy)
        if (x <= 0.01 || y <= 0.01) continue
        touched = true
        // Along the shorter way out, half each.
        if (x < y) {
          const push = (a.cx <= b.cx ? -x : x) / 2
          a.cx += push
          b.cx -= push
        } else {
          const push = (a.cy <= b.cy ? -y : y) / 2
          a.cy += push
          b.cy -= push
        }
      }
      for (const pin of round < PIN_ROUNDS ? sprouts : []) {
        const x = a.width / 2 + PIN_ROOM - Math.abs(a.cx - pin.x)
        const y = a.height / 2 + PIN_ROOM - Math.abs(a.cy - pin.y)
        if (x <= 0.01 || y <= 0.01) continue
        touched = true
        if (x < y) a.cx += a.cx < pin.x ? -x : x
        else a.cy += a.cy < pin.y ? -y : y
      }
      keepIn(a)
    })
    if (!touched) break
  }
  boxes.forEach(keepIn)
  return new Map(boxes.map(({ id, cx, cy }) => [id, { x: cx, y: cy }]))
}
