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

/** The outline of a country or state for its own page, or null where the map only has a dot. */
export function placeShape(id: string): PlaceShape | null {
  const [file, boxes] = isState(id) ? [states, states.boxes] : [small.paths[id] ? small : (world.paths[id]?.length ?? 0) > HEAVY ? coarse : world, coarse.boxes]
  const path = file.paths[id]
  const box = boxes[id]
  if (!path || !box) return null
  const [x0, y0, x1, y1] = box.map((n) => n * file.scale) as [number, number, number, number]
  const unit = Math.max(x1 - x0, y1 - y0) / 100
  const pad = unit * 4
  return { path, unit, viewBox: [x0 - pad, y0 - pad, x1 - x0 + pad * 2, y1 - y0 + pad * 2].map((n) => n.toFixed(1)).join(' ') }
}

/** The places on the other side of the border. */
export const neighboursOf = (id: string): string[] => (isState(id) ? states : world).next[id] ?? []
