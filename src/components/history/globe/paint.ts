import { geoDistance, geoInterpolate } from 'd3-geo'
import { drawHalo, drawSphere, fanOut, isHidden, placer, RAD, type Spot, traceRegion, type View } from '@/components/globe/sphere'
import { terpeneColor } from '@/lib/terpeneColors'
import { type Light, REGION } from '../story'
import type { Cross, GlobeData, Place } from './data'
import { isWide, clamp, labelSpot, type Meet, mix, type Rect, type Size, smooth, span } from './layout'

/** Draws the story's planet on a 2D canvas. It keeps no time: the caller says how far everything has come. */

export type Sprite = HTMLImageElement | null
type Rgb = [number, number, number]

const INK = '#06301a'
const PAPER = '#f7fcf2'
const GLOW = '#c4ff78'

const rgb = (hex: string): Rgb => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)) as Rgb
const blend = (a: string, b: string, t: number) => {
  const [from, to] = [rgb(a), rgb(b)]
  return `#${from.map((one, i) => Math.round(mix(one, to[i]!, t)).toString(16).padStart(2, '0')).join('')}`
}
const blendList = (a: string, b: string, t: number) => {
  const to = b.split(' ').map(Number)
  return a.split(' ').map((one, i) => Math.round(mix(Number(one), to[i]!, t))).join(' ')
}
export function mixLight(a: Light, b: Light, t: number): Light {
  if (a === b || t <= 0) return a
  if (t >= 1) return b
  const each = <T extends readonly string[]>(from: T, to: T) => from.map((one, i) => blend(one, to[i]!, t)) as unknown as T
  return {
    sun: [mix(a.sun[0], b.sun[0], t), mix(a.sun[1], b.sun[1], t)],
    sky: each(a.sky, b.sky),
    sea: each(a.sea, b.sea),
    land: blend(a.land, b.land, t),
    halo: blendList(a.halo, b.halo, t),
    line: blendList(a.line, b.line, t),
    dark: t < 0.5 ? a.dark : b.dark,
  }
}

const easeOut = (t: number) => 1 - (1 - t) ** 3
/** Goes a little too far and comes back, like a stem that springs up. */
const spring = (t: number) => 1 - Math.cos(t * Math.PI * 2.4) * (1 - t) ** 2.6

/** The same with less swing, for a bloom that already fills its place. */
const bloomOpen = (t: number) => 1 - Math.cos(t * Math.PI * 1.7) * (1 - t) ** 3.2

/** Lines fade out over this many pixels before they reach the words. */
const FADE = 90
const distanceTo = ({ x, y, width, height }: Rect, at: { x: number; y: number }) =>
  Math.hypot(Math.max(x - at.x, 0, at.x - x - width), Math.max(y - at.y, 0, at.y - y - height))

/** The moments of a crossing, as parts of its whole length. */
export const MOMENTS = { fly: [0.06, 0.46], turn: [0.46, 0.68], open: [0.64, 0.92], root: [0.72, 0.95] } as const
export interface Pin extends Partial<Place> {
  id: string
  label: string
  /** From 0 to 1. */
  grown: number
  pointed: boolean
}

export interface Frame {
  size: Size
  view: View
  light: Light
  /** From 0 to 1 for each strain that stands on the planet, and for each link between two of them. */
  grown: ArrayLike<number>
  linked: ArrayLike<number>
  crosses: { id: string; t: number; alpha: number; meet: Meet }[]
  pins: Pin[]
  /** What the words cover. Labels keep out. */
  words: Rect[]
  /** From 0 to 1: how clearly the words can be read, and so how far the lines step back behind them. */
  spoken: number
}

interface Ctx extends CanvasRenderingContext2D {}

export function createPainter({ planted, links }: GlobeData, crosses: Record<string, Cross>, sprites: Map<string, Sprite>, large: Map<string, Sprite>, fonts: { text: string; display: string }) {
  const GAP = 2.1
  const homes = fanOut(planted, GAP)
  const centres = fanOut(planted, 0)
  const indexOf = new Map(planted.map(({ id }, index) => [id, index]))
  const routeOf = (from: Place, to: Place) => {
    const ends = [[from.lon, from.lat], [to.lon, to.lat]] as [[number, number], [number, number]]
    return { between: geoInterpolate(...ends), height: Math.min(0.2, geoDistance(...ends) * 0.14) }
  }
  const routes = links.map(({ from, to, unsure }) => ({ ...routeOf(homes[from]!, homes[to]!), unsure }))

  const drawBloom = (ctx: Ctx, sprite: Sprite | undefined, x: number, y: number, width: number, angle: number, name = '') => {
    if (width < 1) return
    if (sprite?.complete && sprite.naturalWidth > 0) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(angle)
      ctx.drawImage(sprite, -width / 2, -width / 2, width, width)
      ctx.restore()
      return
    }
    // A strain without terpene data has no bloom. It is a bare seed.
    ctx.fillStyle = PAPER
    ctx.strokeStyle = INK
    ctx.lineWidth = Math.max(1.5, width * 0.06)
    ctx.beginPath()
    ctx.arc(x, y, width * 0.3, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    if (width < 60) return
    ctx.fillStyle = INK
    ctx.font = `900 ${width * 0.36}px ${fonts.display}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(name.charAt(0), x, y + width * 0.02)
  }

  const label = (ctx: Ctx, text: string, rect: Rect) => {
    ctx.fillStyle = PAPER
    ctx.beginPath()
    ctx.roundRect(rect.x, rect.y, rect.width, rect.height, rect.height / 2)
    ctx.fill()
    ctx.fillStyle = INK
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, rect.x + rect.width / 2, rect.y + rect.height / 2 + 0.5)
  }
  const labelSize = (ctx: Ctx, text: string, pixels: number) => {
    ctx.font = `650 ${pixels}px ${fonts.text}`
    return { width: ctx.measureText(text).width + pixels * 1.3, height: pixels * 1.75 }
  }

  /** A line over the ground, up to `head` of its way. */
  const drawRoute = (ctx: Ctx, view: View, { between, height }: ReturnType<typeof routeOf>, head: number, clear?: (at: { x: number; y: number }) => number) => {
    const place = placer(view)
    const full = ctx.globalAlpha
    ctx.beginPath()
    let drawing = false
    /** How clear the piece of line is that is being drawn, in tenths, so a line is stroked in few pieces. */
    let tone = 10
    const steps = clear ? 72 : 36
    for (let step = 0; step <= steps * head; step++) {
      const along = step / steps
      const [lon, lat] = between(along)
      const at = place(lon, lat, Math.sin(along * Math.PI) * height)
      if (isHidden(view, at)) {
        drawing = false
        continue
      }
      if (drawing) ctx.lineTo(at.x, at.y)
      const next = clear ? Math.round(clear(at) * 10) : 10
      if (next !== tone) {
        ctx.globalAlpha = (full * tone) / 10
        ctx.stroke()
        ctx.beginPath()
        tone = next
        drawing = false
      }
      if (!drawing) ctx.moveTo(at.x, at.y)
      drawing = true
    }
    ctx.globalAlpha = (full * tone) / 10
    ctx.stroke()
    ctx.globalAlpha = full
  }

  return (ctx: Ctx, { size, view, light, grown, linked, crosses: shown, pins, words, spoken }: Frame) => {
    const { width: w, height: h } = size
    const { x, y, radius } = view
    const place = placer(view)
    const unit = Math.min(w, h) / 900
    // From close by, neighbours need fewer degrees to stand clear of each other.
    const gap = Math.min(1, 40 / (radius * RAD) / GAP)
    const near = homes.map((home, i) => ({ ...home, lon: mix(centres[i]!.lon, home.lon, gap), lat: mix(centres[i]!.lat, home.lat, gap) }))
    const standingOf = (id: string, home: Place | null) => near[indexOf.get(id) ?? -1] ?? home

    const [sunX, sunY] = [light.sun[0] * w, light.sun[1] * h]
    const sky = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, Math.hypot(w, h) * 0.82)
    sky.addColorStop(0, light.sky[0])
    sky.addColorStop(0.42, light.sky[1])
    sky.addColorStop(1, light.sky[2])
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, w, h)
    drawHalo(ctx, view, light)

    /** A place on the far side is seen where its way comes over the horizon. */
    const rise = (spot: Spot) => {
      if (spot.z >= 0) return spot
      const away = Math.max(1, Math.hypot(spot.x - x, spot.y - y))
      const out = Math.max(away, radius * 1.02)
      return { ...spot, x: x + ((spot.x - x) / away) * out, y: y + ((spot.y - y) / away) * out }
    }

    const standing = near
      .map((home, index) => ({ ...home, turn: home.index, index, foot: place(home.lon, home.lat, 0), t: grown[index]! }))
      .filter(({ t }) => t > 0)
      .sort((a, b) => a.foot.z - b.foot.z)
    const bloomWidth = clamp(24, radius * 0.085, clamp(30, 51 * unit, 50))
    const headOf = (home: Place, turn: number, t: number) => place(home.lon, home.lat, (Math.min(0.045 + ((turn * 7) % 10) * 0.009, (34 + ((turn * 7) % 10) * 6) / radius)) * Math.min(spring(t), 1.15))
    const stand = ({ lon, lat, turn, foot, t, index }: (typeof standing)[number]) => {
      const head = headOf({ lon, lat }, turn, t)
      const scale = spring(Math.max(0, t * 1.25 - 0.25))
      if (isHidden(view, head) || scale <= 0 || head.x < -60 || head.x > w + 60 || head.y > h + 60) return
      ctx.strokeStyle = INK
      ctx.lineWidth = Math.max(1.5, 2.2 * unit)
      ctx.beginPath()
      ctx.moveTo(foot.x, foot.y)
      ctx.lineTo(head.x, head.y)
      ctx.stroke()
      const { id, bloom } = planted[index]!
      drawBloom(ctx, bloom ? sprites.get(id) : null, head.x, head.y, (bloom ? bloomWidth : bloomWidth * 0.36) * scale, Math.atan2(head.x - x, y - head.y) * 0.8)
    }

    for (const one of standing) if (one.foot.z < 0) stand(one)
    drawSphere(ctx, view, light)

    const clearOfWords = (at: { x: number; y: number }) => 1 - spoken * (1 - smooth(Math.min(1, ...words.map((rect) => distanceTo(rect, at) / FADE))))
    ctx.lineCap = spoken > 0 ? 'butt' : 'round'
    routes.forEach((route, index) => {
      const t = linked[index]!
      if (t <= 0) return
      const calm = span(t, 0.7, 1)
      ctx.strokeStyle = `rgb(${light.line} / ${0.75 - calm * 0.5})`
      ctx.lineWidth = Math.max(1, (2.6 - calm * 1.2) * unit)
      ctx.setLineDash(route.unsure ? [4, 8] : [])
      drawRoute(ctx, view, route, easeOut(Math.min(1, t * 1.25)), clearOfWords)
    })
    ctx.lineCap = 'round'
    ctx.setLineDash([])
    for (const one of standing) if (one.foot.z >= 0) stand(one)

    /** No label lies on another event's pin. */
    const dots = pins.flatMap(({ id, lon, lat, grown: t }) => {
      if (t <= 0 || lon === undefined || lat === undefined || id === REGION.event) return []
      const foot = place(lon, lat, 0)
      return foot.z < 0 ? [] : [{ x: foot.x - 9, y: foot.y - 9, width: 18, height: 18 }]
    })
    const taken = [...words, ...dots]
    for (const { id, label: text, lon, lat, grown: t, pointed } of pins) {
      if (t <= 0) continue
      const pixels = clamp(14, 17 * unit, 19)
      ctx.globalAlpha = Math.min(1, t * 2)
      if (id === REGION.event) {
        ctx.fillStyle = `rgb(130 236 76 / ${pointed ? 0.7 : 0.45})`
        ctx.strokeStyle = PAPER
        ctx.lineWidth = 2
        ctx.setLineDash([3, 7])
        traceRegion(ctx, REGION.lon, REGION.lat, REGION.degrees * easeOut(t))
        ctx.fill()
        ctx.stroke()
        ctx.setLineDash([])
      }
      if (lon === undefined || lat === undefined) continue
      const foot = place(lon, lat, 0)
      if (foot.z < 0) continue
      const r = (pointed ? 13 : 9) * Math.max(0.8, unit) * spring(t)
      if (id !== REGION.event) {
        ctx.fillStyle = PAPER
        ctx.strokeStyle = INK
        ctx.lineWidth = 4 * Math.max(0.8, unit)
        ctx.beginPath()
        ctx.arc(foot.x, foot.y, Math.max(0, r), 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      }
      const room = labelSpot(foot, labelSize(ctx, text, pixels), id === REGION.event ? -12 : r + 9, taken, size)
      if (!room) continue
      taken.push(room)
      label(ctx, text, room)
    }
    ctx.globalAlpha = 1

    for (const { id, t, alpha, meet } of shown) {
      if (alpha <= 0.01) continue
      const cross = crosses[id]!
      ctx.save()
      ctx.globalAlpha = alpha
      drawCross(ctx, cross, t, alpha, meet)
      ctx.restore()
    }

    function drawCross(ctx: Ctx, cross: Cross, t: number, alpha: number, meet: Meet) {
      const { parents } = cross
      const fly = MOMENTS.fly
      const turned = span(t, ...MOMENTS.turn)
      const open = span(t, ...MOMENTS.open)
      const root = smooth(span(t, ...MOMENTS.root))
      const count = parents.length
      const small = Math.max(bloomWidth * 1.15, 44 * Math.max(0.75, unit))
      const big = meet.size * (count === 2 ? 0.52 : 0.46)
      const orbit = meet.size * (count === 2 ? 0.36 : 0.4)
      // In a tall window the words stand right above, so nobody comes from there.
      const tall = !isWide(size)
      const middle = meet.y + (tall && count === 3 ? meet.size * 0.13 : 0)
      const childHome = cross.home
      const childFoot = rise(place(childHome.lon, childHome.lat, 0))
      const pixels = clamp(14, 17 * unit, 20)
      const room = [...words, { x: meet.x - meet.size * 0.5, y: meet.y - meet.size * 0.5, width: meet.size, height: meet.size }]

      // The ways the parents took stay on the ground.
      parents.forEach(({ id, home, confidence }) => {
        const from = standingOf(id, home)
        if (!from || root <= 0) return
        ctx.strokeStyle = `rgb(${light.dark ? '196 255 120' : '6 48 26'} / .85)`
        ctx.lineWidth = Math.max(1.5, 3 * unit)
        ctx.setLineDash(confidence === 'disputed' ? [3, 9] : [])
        drawRoute(ctx, view, routeOf(from, childHome), root)
      })
      ctx.setLineDash([])

      const tags: { name: string; rect: Rect }[] = []
      const flyers = parents.map(({ id, name, lead, home, confidence }, i) => {
        const unsure = confidence === 'disputed'
        const from = standingOf(id, home)
        const turn = homes[indexOf.get(id) ?? -1]?.index ?? 0
        const ground = from && headOf(from, turn, 1)
        const start = ground ? rise(ground) : tall
            ? { x: i < count / 2 ? -big : w + big, y: middle, z: 1 }
            : { x: meet.x + (i - (count - 1) / 2) * w * 0.5, y: -big, z: 1 }
        // Two stand side by side, three in a triangle. Whoever starts further left also stands further left.
        return { id, name, lead, unsure, start, known: from !== null, seen: ground !== null && ground.z >= 0, i }
      })
      const order = flyers.toSorted((a, b) => a.start.x - b.start.x)

      for (const one of flyers) {
        const seat = order.indexOf(one)
        const angle = count === 2 ? [Math.PI, 0][seat]! : [Math.PI * 0.94, Math.PI * 1.5, Math.PI * 0.06][seat]!
        const late = one.i * 0.035
        const u = smooth(span(t, fly[0] + late, fly[1] + late * 0.4))
        const gone = span(turned, 0.72, 1)
        const way = (v: number) => {
          const slot = { x: meet.x + Math.cos(angle) * orbit, y: middle + Math.sin(angle) * orbit }
          const top = { x: mix(one.start.x, slot.x, 0.4), y: Math.min(one.start.y, slot.y) - h * (tall ? 0.01 : 0.1) }
          const [a, b, c] = [(1 - v) ** 2, 2 * v * (1 - v), v * v]
          return { x: a * one.start.x + b * top.x + c * slot.x, y: a * one.start.y + b * top.y + c * slot.y }
        }
        const fade = one.unsure ? 0.62 : 1

        // The plant stays at home. What travels is its bloom.
        if (one.seen) {
          const up = spring(span(t, 0, 0.12))
          ctx.globalAlpha = alpha * fade
          drawBloom(ctx, sprites.get(one.id), one.start.x, one.start.y, small * up, 0, one.name)
          const tag = root > 0 ? labelSpot(one.start, labelSize(ctx, one.name, pixels), small * 0.6, room, size) : null
          if (tag) {
            room.push(tag)
            tags.push({ name: one.name, rect: tag })
          }
        }
        if (u > 0 && open < 1) {
          ctx.globalAlpha = alpha * (1 - open) * 0.9
          ctx.strokeStyle = light.dark ? GLOW : INK
          ctx.lineWidth = Math.max(2, 3.5 * unit)
          ctx.setLineDash(one.unsure ? [2, 11] : [])
          ctx.beginPath()
          for (let step = 0; step <= 24; step++) {
            const at = way((step / 24) * u)
            if (step === 0) ctx.moveTo(at.x, at.y)
            else ctx.lineTo(at.x, at.y)
          }
          ctx.stroke()
          ctx.setLineDash([])
        }
        if (gone < 1 && u > 0) {
          const spun = turned * turned
          const at = u < 1 ? way(u) : { x: meet.x + Math.cos(angle + spun * 4.2) * orbit * (1 - spun * 0.9), y: mix(middle, meet.y, spun) + Math.sin(angle + spun * 4.2) * orbit * (1 - spun * 0.9) }
          const width = mix(small, big, u) * (1 - spun * 0.35)
          ctx.globalAlpha = alpha * fade * (1 - gone)
          drawBloom(ctx, sprites.get(one.id), at.x, at.y, width, (1 - u) * -1.6 + spun * 5, one.name)
          if (one.unsure) {
            ctx.strokeStyle = light.dark ? GLOW : INK
            ctx.lineWidth = Math.max(1.5, 2.5 * unit)
            ctx.setLineDash([2, 10])
            ctx.beginPath()
            ctx.arc(at.x, at.y, width * 0.56, 0, Math.PI * 2)
            ctx.stroke()
            ctx.setLineDash([])
          }
          const named = span(u, 0.1, 0.35) * (1 - span(turned, 0, 0.25))
          if (named > 0) {
            const box = labelSize(ctx, one.name, pixels)
            ctx.globalAlpha = alpha * named
            label(ctx, one.name, { ...box, x: clamp(8, at.x - box.width / 2, w - box.width - 8), y: at.y + width * 0.52 })
          }
        }
        // Each bloom gives its colour to the turn.
        if (turned > 0 && turned < 1) {
          const colour = one.lead ? terpeneColor(one.lead) : PAPER
          for (let k = 0; k < (one.unsure ? 9 : 22); k++) {
            const seed = (k * 0.618034 + one.i * 0.37) % 1
            const at = angle + k * 2.39996 + turned * (3 + seed * 3)
            const out = orbit * (1.15 - turned * (0.75 + seed * 0.4)) * (0.45 + seed * 0.8)
            ctx.globalAlpha = alpha * Math.sin(turned * Math.PI)
            ctx.fillStyle = k % 4 === 0 ? (light.dark ? GLOW : PAPER) : colour
            ctx.beginPath()
            ctx.arc(meet.x + Math.cos(at) * out, meet.y + Math.sin(at) * out, Math.max(2, (3 + seed * 7) * unit), 0, Math.PI * 2)
            ctx.fill()
          }
        }
      }

      if (open <= 0) return
      const unsure = parents.every(({ confidence }) => confidence === 'disputed')
      if (open < 1) {
        const q = easeOut(open)
        const reach = meet.size * mix(0.3, 1.05, q)
        ctx.globalAlpha = alpha * (1 - q)
        if (unsure) {
          ctx.strokeStyle = light.dark ? GLOW : INK
          ctx.lineWidth = Math.max(2, 4 * unit)
          ctx.setLineDash([3, 14])
          ctx.beginPath()
          ctx.arc(meet.x, meet.y, reach * 0.62, 0, Math.PI * 2)
          ctx.stroke()
          ctx.setLineDash([])
        } else {
          const flash = ctx.createRadialGradient(meet.x, meet.y, 0, meet.x, meet.y, reach)
          flash.addColorStop(0, 'rgb(255 255 255 / .95)')
          flash.addColorStop(0.45, 'rgb(230 255 184 / .6)')
          flash.addColorStop(1, 'rgb(196 255 120 / 0)')
          ctx.fillStyle = flash
          ctx.beginPath()
          ctx.arc(meet.x, meet.y, reach, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      // It roots where sources say the strain began.
      if (root > 0) {
        ctx.globalAlpha = alpha
        ctx.strokeStyle = light.dark ? '#82ec4c' : INK
        ctx.lineWidth = Math.max(3, 6 * unit)
        ctx.beginPath()
        ctx.moveTo(meet.x, meet.y)
        const bend = { x: mix(meet.x, childFoot.x, 0.15), y: mix(meet.y, childFoot.y, 0.7) }
        for (let step = 1; step <= 20; step++) {
          const v = (step / 20) * root
          const [a, b, c] = [(1 - v) ** 2, 2 * v * (1 - v), v * v]
          ctx.lineTo(a * meet.x + b * bend.x + c * childFoot.x, a * meet.y + b * bend.y + c * childFoot.y)
        }
        ctx.stroke()
        if (root > 0.9 && childFoot.z >= 0) {
          ctx.fillStyle = PAPER
          ctx.strokeStyle = INK
          ctx.lineWidth = Math.max(2.5, 4 * unit)
          ctx.beginPath()
          ctx.arc(childFoot.x, childFoot.y, Math.max(5, 8 * unit), 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()
        }
      }
      ctx.globalAlpha = alpha
      drawBloom(ctx, large.get(cross.id), meet.x, meet.y, meet.size * bloomOpen(open), (1 - easeOut(open)) * -1.4, cross.name)
      ctx.globalAlpha = alpha * root
      for (const { name, rect } of tags) {
        labelSize(ctx, name, pixels)
        label(ctx, name, rect)
      }
    }
  }
}
