import { RAD, type View } from '@/components/globe/sphere'
import type { Scene } from '../story'

/** Where things stand in the window: pure sums, so that they can be tested without a canvas. */

export interface Size {
  width: number
  height: number
}
export interface Rect extends Size {
  x: number
  y: number
}
export interface Meet {
  x: number
  y: number
  size: number
}

/** The same test as the `wide` mixin of the stylesheet. */
export const isWide = ({ width, height }: Size) => width >= 768 && width >= height

/** Height of the time line at the foot of the window, with the space around it. */
export const FOOT = 92
const AIR = 20
/** On a window that is narrow for its height the planet shrinks with the width, so it stays beside the words. */
const unitOf = ({ width, height }: Size) => Math.min(height, width * 0.625)

export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const clamp = (low: number, value: number, high: number) => Math.min(high, Math.max(low, value))
export const smooth = (t: number) => t * t * (3 - 2 * t)
/** How far `t` has come between two moments, from 0 to 1. */
export const span = (t: number, from: number, to: number) => clamp(0, (t - from) / (to - from), 1)

/** Rests on each scene and turns in between. */
export const dwell = (at: number) => {
  const base = Math.floor(at)
  return base + smooth(span(at - base, 0.22, 0.78))
}

/** The part of a tall window that the words of a scene leave free. */
function freeOf({ height }: Size, words: Rect, above: boolean) {
  return above ? { top: words.y + words.height + AIR, bottom: height - FOOT } : { top: 0, bottom: words.y - AIR }
}

/** Where the parents of a scene meet and the child opens. */
export function meetOf(scene: Scene, size: Size, words: Rect): Meet | null {
  if (scene.kind !== 'cross') return null
  if (isWide(size)) return { x: scene.meet.x * size.width, y: scene.meet.y * size.height, size: scene.meet.size * unitOf(size) }
  const { top, bottom } = freeOf(size, words, true)
  const bloom = clamp(96, (bottom - top) * 0.74, size.width * 0.62)
  return { x: size.width * 0.5, y: top + bloom * 0.5, size: bloom }
}

/** Where the planet hangs in a scene. In a tall window it takes what the words leave. */
export function viewOf(scene: Scene, size: Size, words: Rect): View {
  const { lon, lat, wide, tall } = scene
  if (isWide(size)) {
    const radius = wide.r * unitOf(size)
    // A horizon keeps its height in the window, also when the planet is smaller.
    return { x: wide.x * size.width, y: wide.y > 1 ? (wide.y - wide.r) * size.height + radius : wide.y * size.height, radius, lon, lat }
  }
  const radius = tall.r * size.width
  const above = tall.words === 'above'
  const { top, bottom } = freeOf(size, words, above)
  const meet = meetOf(scene, size, words)
  const edge = meet ? meet.y + meet.size * 0.4 : top + size.height * 0.02
  // A planet that is small enough stands in the middle of its place instead of at the edge.
  const y = above ? edge + radius : Math.min(bottom - radius, Math.max((top + bottom) / 2, size.height * 0.1))
  /** Where the place of the scene should stand, and the turn that brings it there. */
  const goal = meet ? Math.max(meet.y + meet.size * 0.56, bottom - 24) : above ? (edge + bottom) / 2 : (bottom + Math.max(0, y - radius)) / 2
  const turn = Math.asin(clamp(-0.95, (goal - y) / radius, 0.95)) / RAD
  return { x: size.width * 0.5, y, radius, lon: tall.lon, lat: clamp(-89, tall.lat + turn, 89) }
}

/** The last view of a story: the planet steps back from the crossing until all of it can be seen. */
export function codaOf(scene: Scene, size: Size, words: Rect): View | null {
  if (scene.kind !== 'cross' || !scene.coda) return null
  const { lon, lat, wide, tall } = scene.coda
  if (isWide(size)) return { x: wide.x * size.width, y: (wide.y - wide.r) * size.height + wide.r * unitOf(size), radius: wide.r * unitOf(size), lon, lat }
  const meet = meetOf(scene, size, words)!
  const radius = tall * size.width
  return { x: size.width * 0.5, y: meet.y + meet.size * 0.42 + radius, radius, lon, lat }
}

export function mixView(a: View, b: View, t: number): View {
  // The short way round.
  const turn = ((((b.lon - a.lon) % 360) + 540) % 360) - 180
  return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), radius: a.radius * (b.radius / a.radius) ** t, lon: a.lon + turn * t, lat: mix(a.lat, b.lat, t) }
}

const meets = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height

/** The first place beside a point where a label covers nothing, or null. */
export function labelSpot({ x, y }: { x: number; y: number }, label: Size, gap: number, taken: Rect[], window: Size): Rect | null {
  const { width, height } = label
  const spots = [
    [x + gap, y - height / 2],
    [x - gap - width, y - height / 2],
    [x - width / 2, y - gap - height],
    [x - width / 2, y + gap],
  ] as const
  for (const [left, top] of spots) {
    const rect = { x: left, y: top, width, height }
    if (left < 8 || top < 8 || left + width > window.width - 8 || top + height > window.height - FOOT) continue
    if (!taken.some((other) => meets(rect, other))) return rect
  }
  return null
}
