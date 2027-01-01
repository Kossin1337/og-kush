import { shortName } from '@/lib/genealogy'
import { textWidth, type Box, type MapPoint } from '@/lib/spread'
import { crowds } from '@/lib/years'
import { boxAround, fit, type Size, type View } from './camera'
import type { SlimNode } from './slim'

/** A part of the map where many strains began. */
export interface Place {
  name: string
  ids: string[]
}

/** From here on strains with homes this close, in map units, are a crowd that opens when it is tapped. */
const CROWD = 5
const REACH = 14

/** The state in the United States, the town elsewhere. */
const areaOf = ({ place, country }: SlimNode) => {
  const parts = place?.replace(/\s*\([^)]*\)/g, '').split(', ') ?? []
  return (country === 'United States' ? parts.at(-1) : parts[0]) ?? country ?? ''
}

/** Where many strains began, largest first. */
export function placesOf(points: MapPoint[], nodes: SlimNode[]): Place[] {
  const nodeOf = new Map(nodes.map((node) => [node.id, node]))
  return crowds(points, REACH)
    .filter(({ length }) => length >= CROWD)
    .map((ids) => {
      const names = ids.map((id) => areaOf(nodeOf.get(id)!))
      const count = (name: string) => names.filter((one) => one === name).length
      const name = names.reduce((best, one) => (count(one) > count(best) ? one : best))
      return { ids, name: count(name) === names.length ? name : `${name} and around` }
    })
    .sort((a, b) => b.ids.length - a.ids.length)
}

export interface Spot {
  x: number
  y: number
}
export interface Spread {
  view: View
  /** In px of the window. */
  spots: Map<string, Spot>
  r: number
  /** Size of the letters, or null when the cells are too small for names. */
  letters: number | null
  cell: Size
}

const NAMED = { width: 84, height: 69 }
const LARGEST = { width: 158, height: 132 }

/**
 * Opens a crowd over `room`: every bloom gets a cell of its own, large enough for a finger and, where it fits, for its
 * name. The rows run from north to south and each from west to east; stems lead back to the homes.
 */
export function spreadOut(points: MapPoint[], room: Box, maxK: number): Spread {
  const n = points.length
  const size = (columns: number) => ({ width: Math.min(LARGEST.width, room.width / columns), height: Math.min(LARGEST.height, room.height / Math.ceil(n / columns)) })
  const good = (columns: number) => {
    const { width, height } = size(columns)
    return Math.min(width / NAMED.width, height / NAMED.height)
  }
  const columns = Array.from({ length: Math.max(1, Math.min(12, n)) }, (_, i) => i + 1).reduce((best, one) => (good(one) > good(best) ? one : best))
  const cell = size(columns)
  const rows = Math.ceil(n / columns)
  const letters = good(columns) < 1 ? null : cell.width >= 100 ? 15 : 12.5
  const r = letters === null ? Math.min(cell.width, cell.height) * 0.46 : Math.min(cell.width * 0.36, (cell.height - letters * 2.1) / 2, 42)
  const view = fit(boxAround(points)!, { x: room.x + room.width * 0.2, y: room.y + room.height * 0.25, width: room.width * 0.6, height: room.height * 0.5 }, maxK)

  const southwards = points.toSorted((a, b) => a.y - b.y || a.x - b.x)
  const spots = new Map<string, Spot>()
  let taken = 0
  for (let row = 0; row < rows; row++) {
    const many = Math.floor(((row + 1) * n) / rows) - taken
    const middle = { x: room.x + room.width / 2, y: room.y + room.height / 2 + (row - (rows - 1) / 2) * cell.height }
    southwards
      .slice(taken, taken + many)
      .sort((a, b) => a.x - b.x || a.y - b.y)
      .forEach(({ id }, i) => spots.set(id, { x: middle.x + (i - (many - 1) / 2) * cell.width, y: middle.y - (letters ?? 0) * 0.95 }))
    taken += many
  }
  return { view, spots, r, letters, cell }
}

/** A name in one line, or in two when it is wider than its cell. */
export function nameLines(name: string, width: number, letters: number): string[] {
  const text = shortName(name)
  const words = text.split(' ')
  if (words.length === 1 || textWidth(text, letters * 1.15) <= width - 6) return [text]
  const splits = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')])
  return splits.reduce((best, one) => (Math.max(...one.map(({ length }) => length)) < Math.max(...best.map(({ length }) => length)) ? one : best))
}

/** Some places say in brackets where their pin stands. That is a second fact, and it gets its own line. */
export function splitPin(place: string): { place: string; pin: string | null } {
  const pin = /\s*\(pin: ([^)]*)\)/.exec(place)
  return pin ? { place: place.replace(pin[0], ''), pin: pin[1]! } : { place, pin: null }
}
