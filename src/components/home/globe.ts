import { geoDistance, geoInterpolate } from 'd3-geo'
import { drawHalo, drawSphere, fanOut, isHidden, placer, type View } from '../globe/sphere'
import type { PlanetData } from './planetData'

export type { View } from '../globe/sphere'

const ease = (t: number) => 1 - (1 - t) ** 3
/** Goes a little too far and comes back, like a stem that springs up. */
const spring = (t: number) => 1 - Math.cos(t * Math.PI * 2.4) * (1 - t) ** 2.6

interface Plant {
  lon: number
  lat: number
  stem: number
  size: number
}

/** Neighbours get stems of different lengths. */
function plant({ planted }: PlanetData): Plant[] {
  return fanOut(planted, 2.3).map(({ lon, lat, index }, i) => ({
    lon,
    lat,
    stem: 0.05 + ((index * 7) % 10) * 0.014,
    size: planted[i]!.bloom ? 0.105 - Math.min(index, 20) * 0.0016 : 0.02,
  }))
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

  return (ctx: CanvasRenderingContext2D, view: View, grown: ArrayLike<number>, crossed: ArrayLike<number>) => {
    const { x, y, radius } = view
    const place = placer(view)
    const hidden = (p: ReturnType<typeof place>) => isHidden(view, p)

    drawHalo(ctx, view)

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

    drawSphere(ctx, view)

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
