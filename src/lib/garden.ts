import type { Box } from './spread'

/** A round thing that wants to stand at its home, and the room it takes. */
export interface Plant {
  id: string
  x: number
  y: number
  r: number
}

type Point = { x: number; y: number }

const GOLDEN = Math.PI * (3 - Math.sqrt(5))
const ROUNDS = 260
/** In the last rounds nothing pulls home any more, so that nothing overlaps in the end. */
const SETTLE = 90
const PULL = 0.05

/**
 * Lets plants that share a home or stand too close push each other aside, each as near to its home as it can be.
 * Big ones move less than small ones. `walls` are boxes that must stay free, `frame` holds everything.
 * The same input always gives the same garden.
 */
export function plantOut(plants: Plant[], { gap = 0, frame, walls = [] }: { gap?: number; frame?: Box; walls?: Box[] } = {}): Map<string, Point> {
  const shared = new Map<string, number>()
  const spots = plants.map(({ id, x, y, r }) => {
    // Plants of one home start as the seeds of a sunflower.
    const home = `${Math.round(x)}:${Math.round(y)}`
    const n = shared.get(home) ?? 0
    shared.set(home, n + 1)
    return { id, r, home: { x, y }, x: x + Math.cos(n * GOLDEN) * Math.sqrt(n) * r * 1.6, y: y + Math.sin(n * GOLDEN) * Math.sqrt(n) * r * 1.6 }
  })
  for (let round = 0; round < ROUNDS; round++) {
    if (round < ROUNDS - SETTLE) {
      for (const spot of spots) {
        spot.x += (spot.home.x - spot.x) * PULL
        spot.y += (spot.home.y - spot.y) * PULL
      }
    }
    for (let i = 0; i < spots.length; i++) {
      for (let j = i + 1; j < spots.length; j++) {
        const [a, b] = [spots[i]!, spots[j]!]
        const [dx, dy] = [b.x - a.x, b.y - a.y]
        const room = a.r + b.r + gap
        const apart = Math.hypot(dx, dy)
        if (apart >= room) continue
        const [ux, uy] = apart > 1e-6 ? [dx / apart, dy / apart] : [Math.cos(j * GOLDEN), Math.sin(j * GOLDEN)]
        const share = b.r ** 2 / (a.r ** 2 + b.r ** 2)
        const push = room - apart
        a.x -= ux * push * share
        a.y -= uy * push * share
        b.x += ux * push * (1 - share)
        b.y += uy * push * (1 - share)
      }
    }
    for (const spot of spots) {
      for (const wall of walls) {
        // Out by the top or the right-hand side, whichever is nearer. Walls stand in the lower left corner.
        const up = spot.y + spot.r - wall.y
        const right = wall.x + wall.width - (spot.x - spot.r)
        if (up <= 0 || right <= 0) continue
        if (up < right) spot.y -= up
        else spot.x += right
      }
      if (!frame) continue
      spot.x = Math.min(frame.x + frame.width - spot.r, Math.max(frame.x + spot.r, spot.x))
      spot.y = Math.min(frame.y + frame.height - spot.r, Math.max(frame.y + spot.r, spot.y))
    }
  }
  return new Map(spots.map(({ id, x, y }) => [id, { x, y }]))
}

export interface NameTag {
  id: string
  /** The plant the name belongs to. */
  x: number
  y: number
  r: number
  width: number
  height: number
  /** This name has to be shown: it may stand further away, or over plants that have no name now. */
  must?: boolean
}

const overlap = (a: Box, b: Box) =>
  Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y))

const DIRECTIONS = 16
/** How far a name may stand from its plant, in px. The first is the normal place. */
const STEPS = [5, 16, 30, 46, 64, 84, 106, 130, 156]

/**
 * Finds a place for names beside their plants. Names never touch each other, a wall or the edge of the frame.
 * Earlier tags win. One that has to be shown looks further away; the others are left out when there is no room.
 */
export function nameTags(tags: NameTag[], plants: Plant[], { frame, walls = [], gap = 4 }: { frame?: Box; walls?: Box[]; gap?: number } = {}): Map<string, Box> {
  const placed = new Map<string, Box>()
  const named = new Set(tags.filter(({ must }) => must).map(({ id }) => id))
  const squares = plants.map(({ id, x, y, r }) => ({ id, box: { x: x - r * 0.85, y: y - r * 0.85, width: r * 1.7, height: r * 1.7 } }))
  for (const { id, x, y, r, width, height, must } of tags) {
    let best: { box: Box; cost: number } | null = null
    for (const step of must ? STEPS : STEPS.slice(0, 2)) {
      for (let turn = 0; turn < DIRECTIONS; turn++) {
        const angle = (turn / DIRECTIONS) * Math.PI * 2
        const [c, s] = [Math.cos(angle), Math.sin(angle)]
        // The box touches the ring around the plant on the side that looks at it.
        const box = { x: x + c * (r + step) + (c - 1) * (width / 2), y: y + s * (r + step) + (s - 1) * (height / 2), width, height }
        if (frame && (box.x < frame.x || box.y < frame.y || box.x + width > frame.x + frame.width || box.y + height > frame.y + frame.height)) continue
        const roomy = { x: box.x - gap, y: box.y - gap, width: width + gap * 2, height: height + gap * 2 }
        if ([...placed.values(), ...walls].some((other) => overlap(roomy, other) > 0)) continue
        let cost = step * 6 + Math.abs(s) * 8
        for (const other of squares) {
          const covered = overlap(box, other.box)
          if (covered > 0) cost += covered * (!must ? Infinity : named.has(other.id) ? 12 : 1)
        }
        if (cost < (best?.cost ?? Infinity)) best = { box, cost }
      }
    }
    if (best) placed.set(id, best.box)
  }
  return placed
}

/** The next plant in a direction, for arrow keys: near, and rather straight ahead than aside. Null at the edge. */
export function plantTowards(plants: { id: string; x: number; y: number }[], from: Point, [dx, dy]: readonly [number, number]): string | null {
  let best: { id: string; cost: number } | null = null
  for (const { id, x, y } of plants) {
    const along = (x - from.x) * dx + (y - from.y) * dy
    const aside = Math.abs((x - from.x) * dy) + Math.abs((y - from.y) * dx)
    if (along <= 1e-6) continue
    const cost = along + aside * 2.2
    if (cost < (best?.cost ?? Infinity)) best = { id, cost }
  }
  return best?.id ?? null
}
