import type { Box } from '@/lib/spread'

/** Content point p is drawn at p * k + (x, y). */
export interface View {
  k: number
  x: number
  y: number
}

export interface Size {
  width: number
  height: number
}

export const boxAround = (points: { x: number; y: number }[]): Box | null => {
  if (points.length === 0) return null
  const xs = points.map(({ x }) => x)
  const ys = points.map(({ y }) => y)
  const x = Math.min(...xs)
  const y = Math.min(...ys)
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y }
}

/** The view that centres `box` in `frame`, zoomed in as far as it fits, but not past `maxK`. */
export function fit(box: Box, frame: Box, maxK: number): View {
  const k = Math.min(maxK, frame.width / Math.max(box.width, 1e-6), frame.height / Math.max(box.height, 1e-6))
  return {
    k,
    x: frame.x + frame.width / 2 - (box.x + box.width / 2) * k,
    y: frame.y + frame.height / 2 - (box.y + box.height / 2) * k,
  }
}

export const zoomAt = (view: View, factor: number, x: number, y: number): View => ({
  k: view.k * factor,
  x: x - (x - view.x) * factor,
  y: y - (y - view.y) * factor,
})

const RHO = 1.15

/**
 * Smooth flight between two views: zooms out, travels, zooms in (van Wijk and Nuij, 2003).
 * `length` grows with how far it feels, so it can set the duration.
 */
export function flight(from: View, to: View, size: Size): { length: number; at: (t: number) => View } {
  const centre = (view: View) => ({
    x: (size.width / 2 - view.x) / view.k,
    y: (size.height / 2 - view.y) / view.k,
    w: size.width / view.k,
  })
  const a = centre(from)
  const b = centre(to)
  const back = (x: number, y: number, w: number): View => {
    const k = size.width / w
    return { k, x: size.width / 2 - x * k, y: size.height / 2 - y * k }
  }
  const dx = b.x - a.x
  const dy = b.y - a.y
  const distance = Math.hypot(dx, dy)
  if (distance < 1e-3) {
    const zoom = Math.log(b.w / a.w)
    return { length: Math.abs(zoom) / RHO, at: (t) => (t >= 1 ? to : back(b.x, b.y, a.w * Math.exp(zoom * t))) }
  }
  const rho2 = RHO * RHO
  const bend = (w: number, sign: 1 | -1) =>
    (b.w * b.w - a.w * a.w + sign * rho2 * rho2 * distance * distance) / (2 * w * rho2 * distance)
  const r = (value: number) => Math.log(Math.sqrt(value * value + 1) - value)
  const r0 = r(bend(a.w, 1))
  const length = (r(bend(b.w, -1)) - r0) / RHO
  return {
    length: Math.abs(length),
    at: (t) => {
      if (t <= 0) return from
      if (t >= 1) return to
      const s = RHO * t * length + r0
      const along = (a.w / (rho2 * distance)) * (Math.cosh(r0) * Math.tanh(s) - Math.sinh(r0))
      return back(a.x + along * dx, a.y + along * dy, (a.w * Math.cosh(r0)) / Math.cosh(s))
    },
  }
}

/** Seconds a flight should take. */
export const flightTime = (length: number) => Math.min(1.9, Math.max(0.45, length * 0.5))

/** A gentle arc between two map points, as the control points of a quadratic curve. */
export function arc(a: { x: number; y: number }, b: { x: number; y: number }) {
  const lift = Math.hypot(b.x - a.x, b.y - a.y) * 0.22
  return { a, b, c: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - lift } }
}

type Point = { x: number; y: number }
const mix = (p: Point, q: Point, t: number): Point => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t })

/** The point a part `t` of the way along an arc. */
export const arcPoint = ({ a, b, c }: ReturnType<typeof arc>, t: number): Point => mix(mix(a, c, t), mix(c, b, t), t)

/** The first part of an arc, up to t. Growing t draws the line without touching its dash pattern. */
export function arcPath(curve: ReturnType<typeof arc>, t = 1): string {
  const c1 = mix(curve.a, curve.c, t)
  const end = arcPoint(curve, t)
  const f = (n: number) => n.toFixed(2)
  return `M${f(curve.a.x)} ${f(curve.a.y)}Q${f(c1.x)} ${f(c1.y)} ${f(end.x)} ${f(end.y)}`
}
