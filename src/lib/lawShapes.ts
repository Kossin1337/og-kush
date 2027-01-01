import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { isState } from './laws'

interface ShapeFile {
  scale: number
  paths: Record<string, string>
  boxes: Record<string, [number, number, number, number]>
  next: Record<string, string[]>
}
const read = (name: string) => JSON.parse(readFileSync(join(process.cwd(), 'public/laws', name), 'utf8')) as ShapeFile
const coarse = read('outline.json')
const world = read('world.json')
const states = read('states.json')
const small = read('small.json')
/** A longer path than this would weigh more than the rest of its page. */
const HEAVY = 14_000

export interface PlaceShape {
  path: string
  viewBox: string
  /** One screen unit of the drawing, for line widths: the longer side is 100 of them. */
  unit: number
}

type Frame = [number, number, number, number]
const sideOf = ([x0, y0, x1, y1]: Frame) => Math.max(x1 - x0, y1 - y0)

const around = (frames: Frame[]): Frame => [
  Math.min(...frames.map(([x]) => x)),
  Math.min(...frames.map(([, y]) => y)),
  Math.max(...frames.map(([, , x]) => x)),
  Math.max(...frames.map(([, , , y]) => y)),
]
const areaOf = ([x0, y0, x1, y1]: Frame) => (x1 - x0) * (y1 - y0)

/** The frame of every piece of a path. The files only have M, l and z. */
const piecesOf = (path: string): Frame[] =>
  path.split('M').slice(1).map((piece) => {
    const steps = piece.match(/-?\d+(\.\d+)?/g)!.map(Number)
    const spots: Frame[] = []
    let [x, y] = [0, 0]
    for (let i = 0; i < steps.length; i += 2) {
      x += steps[i]!
      y += steps[i + 1]!
      spots.push([x, y, x, y])
    }
    return around(spots)
  })

/**
 * What the page of a place shows: its main land, and then, the largest first, every island that is large for the distance
 * it adds. Corsica and Tobago come along, French Guiana does not. A small island country shows all it has, unless that
 * would make a speck of its main island.
 */
function frameOf(path: string, main: Frame | null, islands: boolean): Frame {
  const pieces = piecesOf(path).sort((a, b) => areaOf(b) - areaOf(a))
  let frame = main ?? pieces[0]!
  if (islands) {
    const whole = around([frame, ...pieces])
    return sideOf(frame) > sideOf(whole) * 0.3 ? whole : frame
  }
  for (let before = 0; before !== sideOf(frame); ) {
    before = sideOf(frame)
    for (const piece of pieces) {
      const wider = around([frame, piece])
      if (sideOf(wider) - sideOf(frame) <= sideOf(piece) * 2) frame = wider
    }
  }
  return frame
}

/** The outline of a country or state for its own page, or null where the map only has a dot. */
export function placeShape(id: string): PlaceShape | null {
  const [file, boxes] = isState(id) ? [states, states.boxes] : [small.paths[id] ? small : (world.paths[id]?.length ?? 0) > HEAVY ? coarse : world, coarse.boxes]
  const path = file.paths[id]
  const box = boxes[id]
  if (!path || !box) return null
  const main = box.map((n) => n * file.scale) as Frame
  const [x0, y0, x1, y1] = frameOf(path, isState(id) ? null : main, file === small)
  const unit = Math.max(x1 - x0, y1 - y0) / 100
  const pad = unit * 4
  return { path, unit, viewBox: [x0 - pad, y0 - pad, x1 - x0 + pad * 2, y1 - y0 + pad * 2].map((n) => n.toFixed(1)).join(' ') }
}

/** The places on the other side of the border. */
export const neighboursOf = (id: string): string[] => (isState(id) ? states : world).next[id] ?? []
