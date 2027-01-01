/** Draws the law map on a canvas. Knows nothing of React: it is told what to show, and draws until nothing moves. */
import type { Size, View } from '../history/camera'

interface PathFile {
  scale: number
  paths: Record<string, string>
  borders: string
  contested?: string
  boxes?: Record<string, number[]>
  labels?: Record<string, [number, number]>
  next?: Record<string, string[]>
}
export interface Outline extends PathFile {
  width: number
  height: number
  sphere: string
  graticule: string
  boxes: Record<string, number[]>
  labels: Record<string, [number, number]>
}
export type Shapes = PathFile
/** Fine coasts of small places. Some are only for their own pages, because their borders are shared with a neighbour. */
export interface SmallShapes {
  scale: number
  paths: Record<string, string>
  pageOnly: string[]
}

interface Land {
  id: string
  path: Path2D
  scale: number
  /** Around all its parts, in map units. */
  box: [number, number, number, number]
  /** Of its longest edge, in map units. */
  longest: number
}

type Rgb = [number, number, number]
interface Paint {
  now: Rgb
  from: Rgb
  to: Rgb
  start: number
  alpha: number
  alphaFrom: number
  alphaTo: number
}

export interface Look {
  color: string
  /** Steps back behind the others. */
  dim: boolean
}

const SEA_LINE = '#0c1a33'
const MARK = 3.4
const FADE = 480
const LIFT = 620
const TRACE = 1100
/** Asked for most, and narrow: their names may reach over their borders, and go before others. */
const WANTED = ['de', 'fr', 'th', 'jp', 'za', 'nl']
/** From this zoom the US states have their names. */
const STATES_AT = 2.8

const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb
const mixed = (a: Rgb, b: Rgb, t: number): Rgb => [0, 1, 2].map((i) => a[i]! + (b[i]! - a[i]!) * t) as Rgb
const css = ([r, g, b]: Rgb, alpha = 1) => `rgb(${r | 0} ${g | 0} ${b | 0} / ${alpha})`
const shade = (color: Rgb, by: number): Rgb => color.map((value) => value * by) as Rgb
const ease = (t: number) => 1 - (1 - t) ** 3

/** Reads a path once for its frame and its longest edge. The file only has M, l and z. */
function measure(d: string, scale: number): Pick<Land, 'box' | 'longest'> {
  const box: Land['box'] = [Infinity, Infinity, -Infinity, -Infinity]
  let longest = 0
  for (const part of d.split('M').slice(1)) {
    const numbers = part.match(/-?\d+/g)!.map(Number)
    let [x, y] = [numbers[0]!, numbers[1]!]
    let length = 0
    for (let i = 2; ; i += 2) {
      box[0] = Math.min(box[0], x / scale)
      box[1] = Math.min(box[1], y / scale)
      box[2] = Math.max(box[2], x / scale)
      box[3] = Math.max(box[3], y / scale)
      if (i >= numbers.length) break
      x += numbers[i]!
      y += numbers[i + 1]!
      length += Math.hypot(numbers[i]!, numbers[i + 1]!)
    }
    longest = Math.max(longest, length / scale)
  }
  return { box, longest }
}

const landsOf = ({ paths, scale }: Pick<PathFile, 'paths' | 'scale'>): Map<string, Land> => new Map(Object.entries(paths).filter(([, d]) => d).map(([id, d]) => [id, { id, path: new Path2D(d), scale, ...measure(d, scale) }]))

export function createPainter(canvas: HTMLCanvasElement, outline: Outline, names: Map<string, string>, still: boolean) {
  const context = canvas.getContext('2d')!
  let lands = landsOf(outline)
  let borders = { path: new Path2D(outline.borders), scale: outline.scale }
  let contested: { path: Path2D; scale: number } | null = null
  let states: { lands: Map<string, Land>; borders: Path2D; scale: number } | null = null
  const sphere = new Path2D(outline.sphere)
  const graticule = new Path2D(outline.graticule)
  const spots = new Map(Object.entries(outline.boxes).map(([id, [x0 = 0, y0 = 0, x1 = 0, y1 = 0]]) => [id, { x: (x0 + x1) / 2, y: (y0 + y1) / 2, width: x1 - x0, height: y1 - y0 }]))
  const labels = new Map(Object.entries(outline.labels))
  /** Large places first: where two names collide, the larger one stays. */
  const sorted = () => [...labels].sort(([a], [b]) => Number(WANTED.includes(b)) - Number(WANTED.includes(a)) || (spots.get(b)?.width ?? 0) * (spots.get(b)?.height ?? 0) - (spots.get(a)?.width ?? 0) * (spots.get(a)?.height ?? 0))
  let order = sorted()

  const paints = new Map<string, Paint>()
  let view: View = { k: 1, x: 0, y: 0 }
  let size: Size = { width: 1, height: 1 }
  let hovered: string | null = null
  let chosen: { id: string; at: number } | null = null
  let leaving: { id: string; at: number } | null = null
  let frame = 0
  const hatch = (() => {
    const tile = document.createElement('canvas')
    tile.width = tile.height = 8
    const pen = tile.getContext('2d')!
    pen.strokeStyle = 'rgb(8 20 40 / 0.55)'
    pen.lineWidth = 1.6
    for (const shift of [-8, 0, 8]) {
      pen.beginPath()
      pen.moveTo(shift, 8)
      pen.lineTo(shift + 8, 0)
      pen.stroke()
    }
    return context.createPattern(tile, 'repeat')!
  })()

  const ask = () => {
    frame ||= requestAnimationFrame(draw)
  }

  const set = (scale: number, rise = 0) => {
    const ratio = canvas.width / size.width
    const k = (view.k / scale) * ratio
    context.setTransform(k, 0, 0, k, view.x * ratio, (view.y - rise) * ratio)
  }
  const flat = () => {
    const ratio = canvas.width / size.width
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
  }
  const inSight = ([x0, y0, x1, y1]: Land['box']) => x1 * view.k + view.x > 0 && x0 * view.k + view.x < size.width && y1 * view.k + view.y > 0 && y0 * view.k + view.y < size.height
  const landOf = (id: string) => lands.get(id) ?? states?.lands.get(id)

  /** The colour of a place now. True while it still changes. */
  const colorNow = (id: string, now: number): { color: Rgb; alpha: number; moving: boolean } => {
    const paint = paints.get(id)
    if (!paint) return { color: [72, 92, 120], alpha: 1, moving: false }
    const t = Math.min(1, Math.max(0, (now - paint.start) / FADE))
    paint.now = mixed(paint.from, paint.to, ease(t))
    paint.alpha = paint.alphaFrom + (paint.alphaTo - paint.alphaFrom) * ease(t)
    return { color: paint.now, alpha: paint.alpha, moving: t < 1 }
  }

  /** A place that has been picked up: its side, its top, and a line that runs around it. */
  const raise = (id: string, up: number, line: number, now: number) => {
    const land = landOf(id)
    if (!land) return
    const wide = Math.max(land.box[2] - land.box[0], land.box[3] - land.box[1]) * view.k
    const height = up * Math.min(16, Math.max(5, wide * 0.045))
    const { color } = colorNow(id, now)
    flat()
    context.save()
    context.shadowColor = `rgb(3 8 20 / ${0.65 * up})`
    context.shadowBlur = 26 * (canvas.width / size.width)
    context.shadowOffsetY = 14 * up * (canvas.width / size.width)
    set(land.scale)
    context.fillStyle = css(shade(color, 0.42))
    context.fill(land.path)
    context.restore()
    for (let rise = 1; rise < height; rise += 1) {
      set(land.scale, rise)
      context.fillStyle = css(shade(color, 0.5 + 0.12 * (rise / height)))
      context.fill(land.path)
    }
    set(land.scale, height)
    context.fillStyle = css(mixed(color, [255, 255, 255], 0.12 * up))
    context.fill(land.path)
    if (id === 'us' && states) {
      for (const state of states.lands.values()) {
        set(state.scale, height)
        context.fillStyle = css(colorNow(state.id, now).color)
        context.fill(state.path)
      }
      set(states.scale, height)
      context.strokeStyle = SEA_LINE
      context.lineWidth = (0.8 * states.scale) / view.k
      context.stroke(states.borders)
      set(land.scale, height)
    }
    if (line > 0) {
      const unit = land.scale / view.k
      const length = land.longest * land.scale
      context.lineJoin = 'round'
      context.lineCap = 'round'
      context.setLineDash(line < 1 ? [length * line, length * 2] : [])
      context.strokeStyle = '#ffffff'
      context.lineWidth = 2.6 * unit
      context.stroke(land.path)
      context.setLineDash([])
    }
  }

  /** A name in a dark shade of its land, or a light one on dark land. Its own colour around it keeps it readable over the sea. */
  const write = (text: string, x: number, y: number, pixels: number, color: Rgb, alpha: number) => {
    const dark = color[0] * 0.3 + color[1] * 0.59 + color[2] * 0.11 < 100
    context.font = `600 ${pixels}px ${getComputedStyle(canvas).fontFamily}`
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.globalAlpha = alpha
    context.lineJoin = 'round'
    context.lineWidth = pixels * 0.3
    context.strokeStyle = css(color)
    context.strokeText(text, x, y)
    context.fillStyle = dark ? '#f7fcf2' : css(shade(color, 0.16))
    context.fillText(text, x, y)
    context.globalAlpha = 1
  }

  function draw(now: number) {
    frame = 0
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    const [w, h] = [Math.round(size.width * ratio), Math.round(size.height * ratio)]
    if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h })
    let moving = false
    context.setTransform(1, 0, 0, 1, 0, 0)
    context.clearRect(0, 0, w, h)

    set(1)
    context.fillStyle = 'rgb(120 190 255 / 0.05)'
    context.fill(sphere)
    context.strokeStyle = 'rgb(160 210 255 / 0.11)'
    context.lineWidth = 0.7 / view.k
    context.stroke(graticule)

    const fillAll = (some: Iterable<Land>) => {
      for (const land of some) {
        const { color, alpha, moving: busy } = colorNow(land.id, now)
        moving ||= busy
        if (!inSight(land.box)) continue
        set(land.scale)
        const near = hovered === land.id ? 0.3 : 0
        context.fillStyle = css(mixed(color, [255, 255, 255], near), alpha)
        context.fill(land.path)
      }
    }
    fillAll(states ? [...lands.values()].filter(({ id }) => id !== 'us') : lands.values())
    if (states) {
      fillAll(states.lands.values())
      set(states.scale)
      context.strokeStyle = SEA_LINE
      context.lineWidth = (Math.min(1, 0.35 + view.k * 0.05) * states.scale) / view.k
      context.stroke(states.borders)
    }
    set(borders.scale)
    context.strokeStyle = SEA_LINE
    context.lineJoin = 'round'
    context.lineWidth = (Math.min(2, 0.75 + view.k * 0.09) * borders.scale) / view.k
    context.stroke(borders.path)
    if (contested) {
      set(contested.scale)
      const unit = contested.scale / view.k
      hatch.setTransform(new DOMMatrix().scale(unit))
      context.fillStyle = hatch
      context.fill(contested.path)
      context.setLineDash([4 * unit, 4 * unit])
      context.strokeStyle = 'rgb(255 255 255 / 0.75)'
      context.lineWidth = unit
      context.stroke(contested.path)
      context.setLineDash([])
    }

    // Small countries get a dot, or nobody would ever find them.
    flat()
    for (const [id, { x, y, width, height }] of spots) {
      if (!names.has(id) || Math.max(width, height) * view.k > MARK * 3) continue
      const { color, alpha } = colorNow(id, now)
      context.beginPath()
      context.arc(x * view.k + view.x, y * view.k + view.y, hovered === id ? MARK * 1.6 : MARK, 0, 7)
      context.fillStyle = css(color, alpha)
      context.fill()
      context.strokeStyle = SEA_LINE
      context.lineWidth = 1
      context.stroke()
    }

    if (leaving) {
      const t = still ? 1 : Math.min(1, (now - leaving.at) / (LIFT * 0.6))
      if (t < 1) {
        raise(leaving.id, 1 - ease(t), 0, now)
        moving = true
      } else leaving = null
    }
    if (chosen) {
      const t = still ? 1 : Math.min(1, (now - chosen.at) / LIFT)
      const line = still ? 1 : Math.min(1, Math.max(0, (now - chosen.at - 180) / TRACE))
      raise(chosen.id, ease(t), ease(line), now)
      moving ||= t < 1 || line < 1
      const spot = spots.get(chosen.id)
      if (spot && Math.max(spot.width, spot.height) * view.k < 24) {
        // A ring around what is too small to see being lifted.
        flat()
        context.beginPath()
        context.arc(spot.x * view.k + view.x, spot.y * view.k + view.y, 10 + 12 * ease(t), 0, 7)
        context.strokeStyle = '#ffffff'
        context.lineWidth = 2.5
        context.stroke()
      }
    }

    // Names, where there is room for them.
    flat()
    const written: [number, number, number, number][] = []
    for (const [id, [x, y]] of order) {
      const name = names.get(id)
      const box = spots.get(id)
      if (!name || !box || (id === 'us' ? states && view.k > STATES_AT : id.startsWith('us-') && view.k <= STATES_AT)) continue
      const wide = box.width * view.k
      const pixels = Math.min(21, Math.max(11, wide / (name.length * 0.62)))
      const room = wide / (name.length * pixels * 0.56)
      // A name is there or it is not: half faded it would be unreadable for as long as the map rests.
      if (WANTED.includes(id) ? room < 0.52 : room < 0.95 || box.height * view.k < pixels * 1.6) continue
      const [half, tall] = [name.length * pixels * 0.29, pixels * 0.6]
      const [cx, cy] = [x * view.k + view.x, y * view.k + view.y]
      if (written.some(([a, b, c, d]) => cx - half < c && cx + half > a && cy - tall < d && cy + tall > b)) continue
      const { color, alpha } = colorNow(id, now)
      if (alpha < 0.55) continue
      written.push([cx - half, cy - tall, cx + half, cy + tall])
      write(name, x * view.k + view.x, y * view.k + view.y, pixels, color, alpha)
    }
    frame = moving && !frame ? requestAnimationFrame(draw) : frame
  }

  return {
    /** The finer shapes, once they have arrived. */
    refine(world: Shapes, us: Shapes, small: SmallShapes) {
      lands = landsOf(world)
      for (const [id, land] of landsOf(small)) if (!small.pageOnly.includes(id)) lands.set(id, land)
      borders = { path: new Path2D(world.borders), scale: world.scale }
      contested = world.contested ? { path: new Path2D(world.contested), scale: world.scale } : null
      states = { lands: landsOf(us), borders: new Path2D(us.borders), scale: us.scale }
      for (const [id, label] of Object.entries(us.labels ?? {})) labels.set(id, label)
      for (const [id, [x0 = 0, y0 = 0, x1 = 0, y1 = 0]] of Object.entries(us.boxes ?? {})) spots.set(id, { x: (x0 + x1) / 2, y: (y0 + y1) / 2, width: x1 - x0, height: y1 - y0 })
      order = sorted()
      ask()
    },
    look(next: Map<string, Look>, origin: string | null) {
      const now = performance.now()
      const start = origin ? spots.get(origin) : null
      for (const [id, { color, dim }] of next) {
        const spot = spots.get(id) ?? spots.get('us')!
        const before = paints.get(id)
        const from = before?.now ?? [52, 70, 100]
        // The change runs over the map like a wave.
        const delay = still ? -FADE : start ? Math.hypot(spot.x - start.x, spot.y - start.y) * 1.3 : 0
        const [to, alphaTo] = [rgb(color), dim ? 0.2 : 1]
        if (before && before.to.join() === to.join() && before.alphaTo === alphaTo) continue
        paints.set(id, { now: from, from, to, start: now + delay, alpha: before?.alpha ?? 1, alphaFrom: before?.alpha ?? 1, alphaTo })
      }
      ask()
    },
    camera(next: View, room: Size) {
      view = next
      size = room
      ask()
    },
    hover(id: string | null) {
      if (id === hovered) return
      hovered = id
      ask()
    },
    choose(id: string | null) {
      if (id === (chosen?.id ?? null)) return
      if (chosen) leaving = { id: chosen.id, at: performance.now() }
      chosen = id ? { id, at: performance.now() } : null
      ask()
    },
    /** The place under a point of the canvas. `reach` is how far beside a small one still counts, in px. */
    at(x: number, y: number, reach: number): string | null {
      const [mx, my] = [(x - view.x) / view.k, (y - view.y) / view.k]
      // Seen from far away the United States are one country. The states open once it is open, or close enough to read their names.
      const apart = view.k > STATES_AT || chosen?.id.startsWith('us')
      const small = [...spots]
        .filter(([id, { width, height }]) => names.has(id) && (apart || !id.startsWith('us-')) && Math.max(width, height) * view.k < 26)
        .map(([id, spot]) => ({ id, far: Math.hypot(spot.x - mx, spot.y - my) * view.k }))
        .sort((a, b) => a.far - b.far)[0]
      if (small && small.far < Math.max(MARK * 1.5, reach * 0.5)) return small.id
      context.setTransform(1, 0, 0, 1, 0, 0)
      const inside = ({ box, path, scale }: Land) => mx >= box[0] && mx <= box[2] && my >= box[1] && my <= box[3] && context.isPointInPath(path, mx * scale, my * scale)
      const state = states && [...states.lands.values()].find(inside)
      if (state) return apart ? state.id : 'us'
      const land = [...lands.values()].find(inside)
      if (land && names.has(land.id)) return land.id
      return small && small.far < reach ? small.id : null
    },
    box: (id: string) => spots.get(id) ?? null,
    stop: () => cancelAnimationFrame(frame),
  }
}
export type Painter = ReturnType<typeof createPainter>
