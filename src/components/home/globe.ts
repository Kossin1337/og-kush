import { type GeoPermissibleObjects, geoDistance, geoInterpolate, geoOrthographic, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import land110 from 'world-atlas/land-110m.json'
import type { PlanetData } from './planetData'

/** Where the planet hangs, in CSS pixels, and which point faces the reader. */
export interface View {
  x: number
  y: number
  radius: number
  lon: number
  lat: number
}

const topology = land110 as unknown as Topology<{ land: GeometryCollection }>
const LAND = feature(topology, topology.objects.land) as GeoPermissibleObjects
const RAD = Math.PI / 180
const GOLDEN = Math.PI * (3 - Math.sqrt(5))

const ease = (t: number) => 1 - (1 - t) ** 3
/** Goes a little too far and comes back, like a stem that springs up. */
const spring = (t: number) => 1 - Math.cos(t * Math.PI * 2.4) * (1 - t) ** 2.6

interface Plant {
  lon: number
  lat: number
  stem: number
  size: number
}

/** Ten strains share Amsterdam. Neighbours fan out over the ground and get stems of different lengths. */
function plant({ planted }: PlanetData): Plant[] {
  const clusters: { lon: number; lat: number; count: number }[] = []
  return planted.map(({ lon, lat, bloom }) => {
    let home = clusters.find((one) => Math.hypot((one.lon - lon) * Math.cos(lat * RAD), one.lat - lat) < 5)
    if (!home) clusters.push((home = { lon, lat, count: 0 }))
    const index = home.count++
    const out = index === 0 ? 0 : 2.3 * Math.sqrt(index)
    return {
      lon: home.lon + (out * Math.cos(index * GOLDEN)) / Math.cos(home.lat * RAD),
      lat: home.lat + out * Math.sin(index * GOLDEN),
      stem: 0.05 + ((index * 7) % 10) * 0.014,
      size: bloom ? 0.105 - Math.min(index, 20) * 0.0016 : 0.02,
    }
  })
}

/**
 * Draws the planet on a 2D canvas. `grown` and `crossed` run from 0 to 1 for each strain and each crossing, so the
 * caller decides the timing and this only draws what it is told.
 */
export function createGlobe(data: PlanetData, sprites: (HTMLImageElement | null)[]) {
  const plants = plant(data)
  const routes = data.crossings.map(([from, to]) => {
    const a = plants[from]!
    const b = plants[to]!
    const ends = [[a.lon, a.lat], [b.lon, b.lat]] as [[number, number], [number, number]]
    return { between: geoInterpolate(...ends), height: Math.min(0.2, geoDistance(...ends) * 0.14) }
  })
  const projection = geoOrthographic().clipAngle(90).precision(0.4)

  return (ctx: CanvasRenderingContext2D, view: View, grown: ArrayLike<number>, crossed: ArrayLike<number>) => {
    const { x, y, radius } = view
    const [sinLat, cosLat] = [Math.sin(view.lat * RAD), Math.cos(view.lat * RAD)]
    /** Screen position of a place, `up` planet radii above the ground. Negative `z` lies on the far side. */
    const place = (lon: number, lat: number, up: number) => {
      const turn = (lon - view.lon) * RAD
      const [s, c] = [Math.sin(lat * RAD), Math.cos(lat * RAD)]
      const r = radius * (1 + up)
      return {
        x: x + r * c * Math.sin(turn),
        y: y - r * (cosLat * s - sinLat * c * Math.cos(turn)),
        z: sinLat * s + cosLat * c * Math.cos(turn),
      }
    }
    const hidden = (p: { x: number; y: number; z: number }) => p.z < 0 && Math.hypot(p.x - x, p.y - y) < radius

    const halo = ctx.createRadialGradient(x, y, radius * 0.97, x, y, radius * 1.32)
    halo.addColorStop(0, 'rgb(50 205 50 / .5)')
    halo.addColorStop(0.35, 'rgb(50 205 50 / .16)')
    halo.addColorStop(1, 'rgb(50 205 50 / 0)')
    ctx.fillStyle = halo
    ctx.beginPath()
    ctx.arc(x, y, radius * 1.32, 0, Math.PI * 2)
    ctx.fill()

    const standing = plants
      .map((one, index) => ({ ...one, index, foot: place(one.lon, one.lat, 0), t: grown[index]! }))
      .filter(({ t }) => t > 0)
      .sort((a, b) => a.foot.z - b.foot.z)
    const stand = ({ lon, lat, stem, size, foot, t, index }: (typeof standing)[number]) => {
      const head = place(lon, lat, stem * Math.min(spring(t), 1.15))
      const scale = spring(Math.max(0, t * 1.25 - 0.25))
      if (hidden(head) || scale <= 0) return
      ctx.strokeStyle = '#06301a'
      ctx.lineWidth = Math.max(1.5, radius * 0.0045)
      ctx.beginPath()
      ctx.moveTo(foot.x, foot.y)
      ctx.lineTo(head.x, head.y)
      ctx.stroke()
      const width = Math.max(size * radius, size > 0.03 ? 30 : 7) * scale
      const sprite = sprites[index]
      if (sprite?.complete && sprite.naturalWidth > 0) {
        ctx.save()
        ctx.translate(head.x, head.y)
        // Each leans out with its stem.
        ctx.rotate(Math.atan2(head.x - x, y - head.y) * 0.8)
        ctx.drawImage(sprite, -width / 2, -width / 2, width, width)
        ctx.restore()
      } else {
        ctx.fillStyle = '#f7fcf2'
        ctx.beginPath()
        ctx.arc(head.x, head.y, (size > 0.03 ? width * 0.25 : width / 2) + 1, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      }
    }

    for (const one of standing) if (one.foot.z < 0) stand(one)

    const sea = ctx.createRadialGradient(x - radius * 0.25, y - radius * 0.72, radius * 0.05, x - radius * 0.1, y - radius * 0.3, radius * 1.25)
    sea.addColorStop(0, '#c4ff78')
    sea.addColorStop(0.28, '#82ec4c')
    sea.addColorStop(0.6, '#32cd32')
    sea.addColorStop(1, '#12932a')
    ctx.fillStyle = sea
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.fill()

    projection.rotate([-view.lon, -view.lat]).translate([x, y]).scale(radius)
    ctx.fillStyle = '#0c5226'
    ctx.beginPath()
    geoPath(projection, ctx)(LAND)
    ctx.fill()

    ctx.lineCap = 'round'
    routes.forEach(({ between, height }, index) => {
      const t = crossed[index]!
      if (t <= 0) return
      const head = ease(Math.min(1, t * 1.25))
      // The line is bright while something travels along it, then stays as a faint trace.
      const calm = Math.max(0, (t - 0.7) / 0.3)
      ctx.strokeStyle = `rgb(247 252 242 / ${1 - calm * 0.62})`
      ctx.lineWidth = Math.max(1, radius * (0.0042 - calm * 0.0022))
      ctx.beginPath()
      let drawing = false
      const steps = 40
      for (let step = 0; step <= steps * head; step++) {
        const along = step / steps
        const [lon, lat] = between(along)
        const at = place(lon, lat, Math.sin(along * Math.PI) * height)
        if (hidden(at)) drawing = false
        else if (drawing) ctx.lineTo(at.x, at.y)
        else {
          ctx.moveTo(at.x, at.y)
          drawing = true
        }
      }
      ctx.stroke()
      if (head < 1) {
        const [lon, lat] = between(head)
        const at = place(lon, lat, Math.sin(head * Math.PI) * height)
        if (!hidden(at)) {
          ctx.fillStyle = '#f7fcf2'
          ctx.beginPath()
          ctx.arc(at.x, at.y, Math.max(3, radius * 0.008), 0, Math.PI * 2)
          ctx.fill()
        }
      }
    })

    for (const one of standing) if (one.foot.z >= 0) stand(one)
  }
}
