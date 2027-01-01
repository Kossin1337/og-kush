import { type GeoPermissibleObjects, geoCircle, geoOrthographic, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import land110 from 'world-atlas/land-110m.json'

/** The planet itself, drawn on a 2D canvas: the home page and the history story both stand their blooms on it. */

/** Where the planet hangs, in CSS pixels, and which point faces the reader. */
export interface View {
  x: number
  y: number
  radius: number
  lon: number
  lat: number
}

/** A point on the screen. Negative `z` lies on the far side. */
export interface Spot {
  x: number
  y: number
  z: number
}

export interface Paint {
  /** From the lit middle of the sea to its shaded edge. */
  sea: readonly [string, string, string, string]
  land: string
  /** Red, green and blue of the light around the planet. */
  halo: string
}

export const LIME: Paint = { sea: ['#c4ff78', '#82ec4c', '#32cd32', '#12932a'], land: '#0c5226', halo: '50 205 50' }

const topology = land110 as unknown as Topology<{ land: GeometryCollection }>
const LAND = feature(topology, topology.objects.land) as GeoPermissibleObjects
export const RAD = Math.PI / 180
const projection = geoOrthographic().clipAngle(90).precision(0.4)
const SEA_STOPS = [0, 0.28, 0.6, 1] as const

/** Screen position of a place, `up` planet radii above the ground. */
export function placer({ x, y, radius, lon: toLon, lat: toLat }: View) {
  const [sinLat, cosLat] = [Math.sin(toLat * RAD), Math.cos(toLat * RAD)]
  return (lon: number, lat: number, up: number): Spot => {
    const turn = (lon - toLon) * RAD
    const [s, c] = [Math.sin(lat * RAD), Math.cos(lat * RAD)]
    const r = radius * (1 + up)
    return {
      x: x + r * c * Math.sin(turn),
      y: y - r * (cosLat * s - sinLat * c * Math.cos(turn)),
      z: sinLat * s + cosLat * c * Math.cos(turn),
    }
  }
}

/** Behind the planet, and not sticking out over its edge. */
export const isHidden = ({ x, y, radius }: View, p: Spot) => p.z < 0 && Math.hypot(p.x - x, p.y - y) < radius

export function drawHalo(ctx: CanvasRenderingContext2D, { x, y, radius }: View, { halo }: Paint = LIME) {
  const glow = ctx.createRadialGradient(x, y, radius * 0.97, x, y, radius * 1.32)
  glow.addColorStop(0, `rgb(${halo} / .5)`)
  glow.addColorStop(0.35, `rgb(${halo} / .16)`)
  glow.addColorStop(1, `rgb(${halo} / 0)`)
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.arc(x, y, radius * 1.32, 0, Math.PI * 2)
  ctx.fill()
}

export function drawSphere(ctx: CanvasRenderingContext2D, { x, y, radius, lon, lat }: View, { sea, land }: Paint = LIME) {
  const water = ctx.createRadialGradient(x - radius * 0.25, y - radius * 0.72, radius * 0.05, x - radius * 0.1, y - radius * 0.3, radius * 1.25)
  SEA_STOPS.forEach((stop, i) => water.addColorStop(stop, sea[i]!))
  ctx.fillStyle = water
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fill()

  projection.rotate([-lon, -lat]).translate([x, y]).scale(radius)
  ctx.fillStyle = land
  ctx.beginPath()
  geoPath(projection, ctx)(LAND)
  ctx.fill()
}

/** The outline of a round region on the planet last drawn, for a place that is known only roughly. */
export function traceRegion(ctx: CanvasRenderingContext2D, lon: number, lat: number, degrees: number) {
  ctx.beginPath()
  geoPath(projection, ctx)(geoCircle().center([lon, lat]).radius(degrees)())
}

const GOLDEN = Math.PI * (3 - Math.sqrt(5))

/** Ten strains share Amsterdam. Neighbours fan out over the ground, `gap` degrees apart, and `index` counts them. */
export function fanOut(homes: readonly { lon: number; lat: number }[], gap: number): { lon: number; lat: number; index: number }[] {
  const clusters: { lon: number; lat: number; count: number }[] = []
  return homes.map(({ lon, lat }) => {
    let home = clusters.find((one) => Math.hypot((one.lon - lon) * Math.cos(lat * RAD), one.lat - lat) < 5)
    if (!home) clusters.push((home = { lon, lat, count: 0 }))
    const index = home.count++
    const out = index === 0 ? 0 : gap * Math.sqrt(index)
    return {
      lon: home.lon + (out * Math.cos(index * GOLDEN)) / Math.cos(home.lat * RAD),
      lat: home.lat + out * Math.sin(index * GOLDEN),
      index,
    }
  })
}
