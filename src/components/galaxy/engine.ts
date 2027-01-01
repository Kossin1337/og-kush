import { BACK, FRONT, HOME_DISTANCE, LEAN, SWAY, WORD_DEPTH, type Galaxy } from '@/lib/galaxy'
import { terpeneColor } from '@/lib/terpeneColors'
import atlas from './atlas.json'
import { createBatch, createProgram, fillTexture, loadBitmap, paintTexture, type Batch, type Program } from './gl'
import {
  BLOOM_FRAGMENT,
  BLOOM_VERTEX,
  GROUND_FRAGMENT,
  GROUND_VERTEX,
  LABEL_FRAGMENT,
  LINE_FRAGMENT,
  LINE_STEPS,
  LINE_VERTEX,
  NEBULA_FRAGMENT,
  WORD_FRAGMENT,
  WORD_VERTEX,
} from './shaders'

export interface Insets {
  top: number
  right: number
  bottom: number
  left: number
}

/** A control that lies over the picture, in pixels of the picture. Names fade before they run under it. */
export interface Taken {
  left: number
  top: number
  right: number
  bottom: number
}

export interface EngineOptions {
  host: HTMLElement
  galaxy: Galaxy
  /** The name next to the strain that is pointed at, and one small label per neighbour. Moved here, filled by React. */
  tag: HTMLElement
  chips: (HTMLElement | null)[]
  still: boolean
  insets: () => Insets
  taken: () => Taken[]
  onPoint: (index: number | null) => void
  onSelect: (index: number | null) => void
  onRegion: (region: number) => void
  /** The blooms leave their common sphere: time for the controls to appear. */
  onOpen: () => void
  /** The view left home, so blooms may pass under the title, or came back. */
  onAway: (away: boolean) => void
  onFail: () => void
}

export interface Engine {
  /** Lets the opening run. Until then the sphere waits. */
  start: () => void
  point: (index: number | null) => void
  select: (index: number | null) => void
  filter: (region: number | null) => void
  zoom: (factor: number) => void
  home: () => void
  resize: () => void
  /** The controls changed. */
  refresh: () => void
  dispose: () => void
}

/** Names and lines are light on the night. */
const INK = [0.969, 0.988, 0.949] as const
const GLOW = [0.769, 1, 0.471] as const
/** The names hang in front of the middle and are gone before the camera reaches them. */
const WORDS_GONE = 17
const WORDS_FULL = 26
const GROUND_DEPTH = -6
/** Wisps in front of the blooms' middle, and two layers of far lights: depth and size of a cell, in world units. */
const WISPS_DEPTH = 5
const FAR_STARS = { z: -46, cell: 3.1 }
const NEAR_STARS = { z: -14, cell: 4.3 }
const NEBULA_SIZE = 1024
/** World box the colour of the ground is painted on. */
const FIELD = { x: 36, y: 36 }
const NEAREST = 4
const FURTHEST = HOME_DISTANCE * 1.06
const MAX_RATIO = 2
const MAX_PIXELS = 5_500_000
/** Seconds per frame that count as slow, and how many slow frames in a row lower the resolution. */
const SLOW = 1 / 26
const PATIENCE = 24

/** A bloom this close to the camera starts to fade, so it never fills the view. */
const PASSING = 8
const SPHERE = 4.1
/** The opening starts this close, so the blooms fly past the camera while it draws back. */
const ENTRY = 23
const ENTRY_TIME = 2.9
const GATHER = 1.15
const BURST = 1.9
const STAGGER = 0.75

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount
const smooth = (low: number, high: number, value: number) => {
  const t = clamp((value - low) / (high - low), 0, 1)
  return t * t * (3 - 2 * t)
}
const inOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)
const outBack = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2
const rgb = (hex: string): [number, number, number] =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]

/** Light in a terpene's colour: the same hue at full strength, a little paler than the petals. */
function lightOf(id: string): [number, number, number] {
  // Myrcene leads most strains, and its light is the lime lamp of the site.
  if (id === 'myrcene') return [0.42, 1, 0.42]
  const color = rgb(terpeneColor(id))
  const top = Math.max(...color)
  return color.map((value) => mix(value / top, 1, 0.14)) as [number, number, number]
}

interface Resources {
  ground: Program
  blooms: Program
  words: Program
  labels: Program
  lines: Program
  bloomBatch: Batch
  wordBatch: Batch
  labelBatch: Batch
  lineBatch: Batch
  empty: WebGLVertexArrayObject
  colors: WebGLTexture
  nebula: WebGLTexture
  sheet: WebGLTexture
  sharp: WebGLTexture
  wordSheet: WebGLTexture
  labelSheet: WebGLTexture
}

export function createEngine(options: EngineOptions): Engine | null {
  const { host, galaxy, tag, chips, still } = options
  const { strains, regions } = galaxy
  const count = strains.length

  // A canvas of its own, because a canvas never gets a second context after its first one is given back.
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' })
  if (!context) return null
  const gl = context
  host.prepend(canvas)

  const colors = strains.map(({ region }) => lightOf(regions[region]!.id))
  const wordLights = regions.map(({ id }) => lightOf(id))
  const cells = strains.map(({ id }) => atlas.blooms.ids.indexOf(id))

  // The box around all blooms and names, as seen from home.
  const edges = [
    ...strains.map(({ position: [x, y, z] }) => {
      const k = HOME_DISTANCE / (HOME_DISTANCE - z)
      return [x * k - k, x * k + k, y * k - k, y * k + k]
    }),
    ...regions.map(({ word: { x, y, width: w, height: h } }) => [x - w / 2, x + w / 2, y - h / 2, y + h / 2]),
  ]
  const [left, right, low, high] = [Math.min, Math.max, Math.min, Math.max].map((pick, i) =>
    pick(...edges.map((edge) => edge[i]!)),
  ) as [number, number, number, number]
  const span = { x: right - left, y: high - low }
  const centre = { x: (left + right) / 2, y: (low + high) / 2 }

  // ---- State. Everything that moves lives in plain arrays; React hears only about events.
  const at = { x: new Float32Array(count), y: new Float32Array(count), z: new Float32Array(count) }
  const shown = new Float32Array(count)
  const lift = new Float32Array(count)
  const goal = strains.map(({ position: [x, y, z] }) => ({ x, y, z }))
  const sphere = onSphere(galaxy)
  const phase = strains.map((_, index) => (index * 2.399) % (Math.PI * 2))
  const delay = strains.map(({ position: [x, y] }) => Math.hypot(x, y))
  const farthest = Math.max(...delay)
  delay.forEach((value, index) => (delay[index] = (value / farthest) * STAGGER))
  const wordShown = new Float32Array(regions.length)
  /** How free each name stands: now, and where it is on its way to. */
  const wordClear = new Float32Array(regions.length)
  const wordGoal = new Float32Array(regions.length)

  const camera = { x: 0, y: 0, d: ENTRY }
  const aim = still ? { ...centre, d: HOME_DISTANCE } : { ...camera }
  const middle = { x: 0, y: 0 }
  const tilt = { x: 0, y: 0 }
  let landed = false
  let named = 0
  const lamp = { x: 0, y: 0, w: 1, h: 1, shade: 0 }
  const pointer = { x: 0.5, y: 0.5 }
  const speed = { x: 0, y: 0 }
  let flight: { from: typeof camera; to: typeof camera; time: number; length: number; arc: number } | null = null

  let [width, height, ratio, focal] = [1, 1, 1, 1]
  let insets = options.insets()
  let taken = options.taken()
  let pointed: number | null = null
  let selected: number | null = null
  let region: number | null = null
  let owner: number | null = null
  let drawn = 0
  let lineShown = 0
  let sharpShown = 0
  let sharpOf: number | null = null
  let clock = 0
  let opening: number | null = null
  let opened = false
  let entered = still
  let away = false
  let energy = 0
  let rest = 0
  let ready = false
  let frame = 0
  let detail = 1
  let slow = 0
  let last = 0
  let disposed = false
  let resources: Resources | null = null
  const abort = new AbortController()

  const settled = () => opening !== null && opening >= GATHER + BURST + STAGGER

  // ---- Places on screen
  const scaleAt = (z: number) => focal / Math.max(0.5, camera.d - z)
  const toX = (x: number, z: number) => middle.x + (x + tilt.x * z - camera.x) * scaleAt(z)
  const toY = (y: number, z: number) => middle.y - (y + tilt.y * z - camera.y) * scaleAt(z)
  const usable = () => ({
    w: width - insets.left - insets.right,
    h: height - insets.top - insets.bottom,
    x: insets.left + (width - insets.left - insets.right) / 2,
    y: insets.top + (height - insets.top - insets.bottom) / 2,
  })

  /** 1 for a name that stands free, 0 for one that would touch an edge or a control. `soft`: pixels in which it fades. */
  const clearOf = (x: number, y: number, w: number, h: number, soft: number) => {
    const [l, t, r, b] = [x - w / 2, y - h / 2, x + w / 2, y + h / 2]
    const gaps = taken.map((box) => Math.max(box.left - r, l - box.right, box.top - b, t - box.bottom))
    return smooth(0, soft, Math.min(l, t, width - r, height - b, ...gaps))
  }

  const near = (index: number | null) => (index === null ? [] : strains[index]!.near)

  /** Size of one world unit, in pixels, when a strain is open with its neighbours around it. */
  const openUnit = () => {
    const { w, h } = usable()
    return clamp(Math.min(w / 11.8, h / 12.8), 25, 72)
  }

  function arrange(): void {
    strains.forEach(({ position: [x, y, z] }, index) =>
      Object.assign(goal[index]!, { x, y, z: selected === null ? z : z * 0.5 - 8 }),
    )
    if (selected === null) return
    const sun = strains[selected]!.position
    Object.assign(goal[selected]!, { z: 0 })
    // The five nearest gather around the open strain. How far out they stop follows their real distance, which a flat map
    // cannot keep for all pairs at once. They keep their direction as far as there is room.
    const list = near(selected).map(({ index, distance }) => {
      const [x, y] = strains[index]!.position
      return { index, distance, angle: Math.atan2(y - sun[1], x - sun[0]) }
    })
    list.sort((a, b) => a.angle - b.angle)
    const gap = (2 * Math.PI) / Math.max(5, list.length) - 0.12
    for (let step = 0; step < 60; step++) {
      list.forEach((entry, i) => {
        const next = list[(i + 1) % list.length]!
        if (next === entry) return
        const between = next.angle - entry.angle + (i + 1 === list.length ? 2 * Math.PI : 0)
        if (between >= gap) return
        entry.angle -= (gap - between) / 2
        next.angle += (gap - between) / 2
      })
    }
    for (const { index, distance, angle } of list) {
      const radius = 3.15 + 3 * Math.min(distance, 0.7) ** 0.6
      Object.assign(goal[index]!, {
        x: sun[0] + Math.cos(angle) * radius,
        y: sun[1] + Math.sin(angle) * radius,
        z: 0,
      })
    }
  }

  // ---- Camera
  function fly(to: Partial<typeof camera>): void {
    const target = { x: to.x ?? aim.x, y: to.y ?? aim.y, d: clamp(to.d ?? aim.d, NEAREST, FURTHEST) }
    Object.assign(aim, target)
    Object.assign(speed, { x: 0, y: 0 })
    if (still) Object.assign(camera, target)
    else {
      const far = Math.hypot(target.x - camera.x, target.y - camera.y)
      const seen = (Math.min(width, height) / focal) * Math.max(camera.d, target.d)
      const ways = far / seen + Math.abs(Math.log(target.d / camera.d)) * 0.5
      flight = {
        from: { ...camera },
        to: target,
        time: 0,
        length: clamp(0.75 + ways * 0.5, 0.75, 1.6),
        arc: Math.min(0.5, far / seen) * (camera.d + target.d < 1.5 * HOME_DISTANCE ? 0.9 : 0.1),
      }
    }
    wake()
  }

  /** The nearest place from which all of these points fit next to the controls. */
  function closest(points: { at: readonly [number, number, number]; margin: number }[]): typeof camera {
    const { w, h } = usable()
    /** From where a camera at distance `d` sees all points between two edges `size` apart, or null when it cannot. */
    const middleOf = (axis: 0 | 1, size: number, d: number) => {
      const half = (z: number) => (size * (d - z)) / (2 * focal)
      const least = Math.max(...points.map(({ at: spot, margin }) => spot[axis] + margin - half(spot[2])))
      const most = Math.min(...points.map(({ at: spot, margin }) => spot[axis] - margin + half(spot[2])))
      return least <= most ? (least + most) / 2 : null
    }
    let [close, far] = [Math.max(...points.map(({ at: spot }) => spot[2])) + PASSING, FURTHEST * 2]
    for (let step = 0; step < 24; step++) {
      const d = (close + far) / 2
      if (middleOf(0, w, d) === null || middleOf(1, h, d) === null) close = d
      else far = d
    }
    return { x: middleOf(0, w, far) ?? centre.x, y: middleOf(1, h, far) ?? centre.y, d: far }
  }

  const goHome = () => fly({ ...centre, d: HOME_DISTANCE })

  /**
   * How far the camera may leave the middle. While everything fits into the view it has to stay inside, and from closer
   * by there is always as much of the galaxy in the view as fits, with a margin that lets the outer blooms come inwards.
   */
  const reachOf = (size: number, extent: number, d: number) => {
    const spare = ((size / focal) * d - extent) / 2
    return spare > 0 ? Math.min(spare, 1.5) : -spare + Math.min(4, -spare * 0.5)
  }
  const bounds = () => ({
    x: reachOf(usable().w, span.x, aim.d),
    y: reachOf(usable().h, span.y, aim.d),
  })
  function hold(): void {
    aim.d = clamp(aim.d, NEAREST, FURTHEST)
    const { x, y } = bounds()
    aim.x = clamp(aim.x, centre.x - x, centre.x + x)
    aim.y = clamp(aim.y, centre.y - y, centre.y + y)
  }
  /** A hand can pull the view a little past its end. It gives less and less, and goes back when let go. */
  function stretch(): void {
    const { x, y } = bounds()
    const give = (value: number, limit: number, most: number) => {
      const over = Math.abs(value) - limit
      return over <= 0 ? value : Math.sign(value) * (limit + most * (1 - Math.exp(-over / (most * 2.5))))
    }
    const most = 2.2 * (aim.d / HOME_DISTANCE)
    aim.x = centre.x + give(pulled.x - centre.x, x, most)
    aim.y = centre.y + give(pulled.y - centre.y, y, most)
  }

  function zoomAt(factor: number, x: number, y: number): void {
    flight = null
    const before = aim.d
    aim.d = clamp(aim.d / factor, NEAREST, FURTHEST)
    // The point under the pointer stays where it is.
    const shift = (before - aim.d) / focal
    aim.x += (x - middle.x) * shift
    aim.y -= (y - middle.y) * shift
    hold()
    wake()
  }

  // ---- Frames
  function wake(): void {
    rest = 0
    schedule()
  }
  function schedule(): void {
    if (frame === 0 && !disposed) frame = requestAnimationFrame(tick)
  }

  function tick(now: number): void {
    frame = 0
    if (!resources || !ready) return
    const step = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
    last = now
    slow = step > SLOW ? slow + 1 : 0
    if (slow > PATIENCE && detail > 0.5 && !still) {
      detail *= 0.75
      slow = 0
      sharpness()
    }
    const moving = advance(step)
    draw()
    if (moving) schedule()
    else last = 0
  }

  /** Moves everything on by `step` seconds. True while something still moves. */
  function advance(step: number): boolean {
    let busy = false
    /** Goes towards `to` fast at first and then ever slower, the same at any frame rate. */
    const ease = (from: number, to: number, rate: number, close = 0.0015) => {
      if (still || Math.abs(to - from) < close) return to
      busy = true
      return to + (from - to) * Math.exp(-rate * step)
    }
    clock += step

    if (opening !== null && !settled()) {
      opening = still ? Infinity : opening + step
      busy = true
      if (!opened && opening > GATHER + 0.7) {
        opened = true
        options.onOpen()
      }
      if (!entered && opening > GATHER) {
        entered = true
        insets = options.insets()
        flight = { from: { ...camera }, to: { ...centre, d: HOME_DISTANCE }, time: 0, length: ENTRY_TIME, arc: 0 }
        Object.assign(aim, flight.to)
      }
    } else if (opening === null) busy = !still

    // Blooms sway while someone is there and come to rest when nothing happens, so an idle page draws nothing.
    rest += step
    energy = still ? 0 : ease(energy, rest < 7 || !settled() ? 1 : 0, rest < 7 ? 2 : 0.9)
    if (energy > 0) busy = true

    if (flight) {
      flight.time += step / flight.length
      const t = inOut(Math.min(1, flight.time))
      const { from, to, arc } = flight
      camera.x = mix(from.x, to.x, t)
      camera.y = mix(from.y, to.y, t)
      camera.d = Math.exp(mix(Math.log(from.d), Math.log(to.d), t)) * (1 + arc * Math.sin(Math.PI * t) ** 2)
      busy = true
      if (flight.time >= 1) flight = null
    } else {
      if (!drag && (Math.abs(speed.x) > 1 || Math.abs(speed.y) > 1)) {
        const slow = Math.exp(-9 * step)
        aim.x -= (speed.x * step) / scaleAt(0)
        aim.y += (speed.y * step) / scaleAt(0)
        speed.x *= slow
        speed.y *= slow
        hold()
        busy = true
      }
      const rate = drag ? 40 : 11
      camera.x = ease(camera.x, aim.x, rate)
      camera.y = ease(camera.y, aim.y, rate)
      camera.d = ease(camera.d, aim.d, rate)
    }

    const gone = Math.hypot(aim.x - centre.x, aim.y - centre.y) > 2.6 || aim.d < HOME_DISTANCE * 0.86
    if (settled() && gone !== away) {
      away = gone
      options.onAway(away)
    }

    const room = opening !== null && opening > GATHER ? usable() : { x: width / 2, y: height / 2 }
    middle.x = ease(middle.x, room.x, 3.2, 0.1)
    middle.y = ease(middle.y, room.y, 3.2, 0.1)
    const lean = still || selected !== null ? 0.03 : LEAN
    tilt.x = still ? 0 : ease(tilt.x, (0.5 - pointer.x) * lean, 4, 0.0003)
    tilt.y = still ? 0 : ease(tilt.y, (pointer.y - 0.5) * lean, 4, 0.0003)

    const focus = selected ?? pointed
    const ring = new Set(near(focus).map(({ index }) => index))
    strains.forEach((strain, index) => {
      let seen = 1
      if (region !== null && strain.region !== region) seen = 0.16
      if (focus !== null) {
        if (index === focus || ring.has(index)) seen = 1
        else seen = Math.min(seen, selected === null ? 0.42 : 0.13)
      }
      shown[index] = ease(shown[index]!, seen, selected === null ? 9 : 6)
      const raised = index === selected ? 0.62 : index === pointed ? (selected === null ? 0.45 : 0.16) : 0
      lift[index] = ease(lift[index]!, raised, 11)
      if (settled()) {
        const { x, y, z } = goal[index]!
        at.x[index] = ease(at.x[index]!, x, 5.2)
        at.y[index] = ease(at.y[index]!, y, 5.2)
        at.z[index] = ease(at.z[index]!, z, 5.2)
      } else openingPlace(index)
    })

    regions.forEach((_, index) => {
      const wanted =
        selected !== null ? 0.07 : region !== null ? (index === region ? 1 : 0.1) : pointed !== null ? 0.3 : 1
      wordShown[index] = ease(wordShown[index]!, wanted, 6)
      // Gone at once where it would be cut off, and back softly.
      const clear = wordClear[index]!
      const goal = wordGoal[index]!
      wordClear[index] = goal < clear ? goal : ease(clear, goal, 6)
    })
    // The names wait until the blooms and the camera have arrived. Before that they would run through the page's words.
    landed ||= settled() && flight === null && Math.hypot(middle.x - room.x, middle.y - room.y) < 4
    named = ease(named, landed ? 1 : 0, 4)

    const wantedLines = focus !== null && settled()
    if (wantedLines && owner !== focus) {
      owner = focus
      drawn = still ? 1 : 0
      lineShown = 1
    }
    lineShown = ease(lineShown, wantedLines ? 1 : 0, 10)
    if (owner !== null && drawn < 1) {
      drawn = Math.min(1, drawn + step / 0.7)
      busy = true
    }
    sharpShown = ease(sharpShown, sharpOf !== null && sharpOf === selected ? 1 : 0, 8)

    const open = selected !== null
    lamp.shade = ease(lamp.shade, open ? 1 : 0, 3.5)
    lamp.x = ease(lamp.x, open ? middle.x : mix(middle.x, pointer.x * width, 0.3), 3.5, 0.5)
    lamp.y = ease(lamp.y, open ? middle.y : mix(middle.y, pointer.y * height, 0.3), 3.5, 0.5)
    lamp.w = ease(lamp.w, open ? Math.max(openUnit() * 9, width * 0.42) : Math.max(width * 0.6, height * 0.5), 3.5, 0.5)
    lamp.h = ease(lamp.h, open ? Math.max(openUnit() * 9, height * 0.55) : height * 0.74, 3.5, 0.5)
    return busy
  }

  /** From one large bloom made of all blooms, each flies out on its own curve to where it belongs. */
  function openingPlace(index: number): void {
    const time = opening ?? 0
    const grown = still ? 1 : outBack(clamp(clock / 0.9, 0, 1))
    const t = inOut(clamp((time - GATHER - delay[index]!) / BURST, 0, 1))
    const turn = clock * 0.55 + 0.4
    const [sx, sy, sz] = sphere[index]!
    const swell = SPHERE * grown * (1 + 0.1 * smooth(0, GATHER, time))
    const rx = (sx * Math.cos(turn) + sz * Math.sin(turn)) * swell
    const rz = (sz * Math.cos(turn) - sx * Math.sin(turn)) * swell
    const { x, y, z } = goal[index]!
    const swirl = Math.sin(Math.PI * t) * 0.42
    const [px, py] = [mix(rx, x, t), mix(sy * swell, y, t)]
    at.x[index] = px * Math.cos(swirl) - py * Math.sin(swirl)
    at.y[index] = px * Math.sin(swirl) + py * Math.cos(swirl)
    at.z[index] = mix(rz, z, t) + Math.sin(Math.PI * t) * 5
  }

  const order = strains.map((_, index) => index)
  const keys = new Float32Array(count)

  function draw(): void {
    const { ground, blooms, words, labels, lines, bloomBatch, wordBatch, labelBatch, lineBatch } = resources!
    const birth = still ? 1 : clamp(clock / 0.7, 0, 1)
    const time = opening ?? 0
    const bloomed = smooth(GATHER + 0.3, GATHER + BURST, time)
    gl.viewport(0, 0, canvas.width, canvas.height)

    // The ground
    gl.disable(gl.BLEND)
    ground.use()
    gl.uniform2f(ground.uniform('uSize'), width, height)
    gl.uniform4f(ground.uniform('uLamp'), lamp.x, lamp.y, lamp.w, lamp.h)
    gl.uniform1f(ground.uniform('uShade'), lamp.shade)
    gl.uniform1f(ground.uniform('uTint'), bloomed * mix(1, 0.3, lamp.shade))
    for (const [name, z] of [
      ['uField', GROUND_DEPTH],
      ['uNear', WISPS_DEPTH],
    ] as const) {
      // Painted from the bottom up, like everything a program paints.
      gl.uniform4f(
        ground.uniform(name),
        toX(-FIELD.x, z),
        toY(-FIELD.y, z),
        2 * FIELD.x * scaleAt(z),
        -2 * FIELD.y * scaleAt(z),
      )
    }
    for (const [name, { z, cell }] of [
      ['uFarStars', FAR_STARS],
      ['uNearStars', NEAR_STARS],
    ] as const)
      gl.uniform3f(ground.uniform(name), toX(0, z), toY(0, z), cell * scaleAt(z))
    gl.uniform1f(ground.uniform('uTime'), still ? 0 : clock)
    bind(0, resources!.nebula, ground, 'uNebula')
    gl.bindVertexArray(resources!.empty)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

    // Names of the regions
    let n = 0
    const word = (id: string, x: number, y: number, size: number, opacity: number, light: readonly number[]) => {
      if (opacity < 0.004) return
      const [left, top, w, h] = atlas.words.rects[id as keyof typeof atlas.words.rects].rect as [
        number,
        number,
        number,
        number,
      ]
      const k = size / atlas.words.size / 2
      wordBatch.data.set(
        [
          x,
          y,
          w * k,
          h * k,
          left / atlas.words.width,
          top / atlas.words.height,
          w / atlas.words.width,
          h / atlas.words.height,
          ...INK,
          opacity,
          ...light,
          0,
        ],
        n++ * 16,
      )
    }
    const wordNear = smooth(WORDS_GONE, WORDS_FULL, camera.d)
    const wordScale = scaleAt(WORD_DEPTH)
    const homeScale = HOME_DISTANCE / (HOME_DISTANCE - WORD_DEPTH)
    regions.forEach(({ id, word: { x, y, size, width: wide, height: high } }, index) => {
      const k = mix(0.95, 1, named) / homeScale
      const unit = wordScale / homeScale
      const [left, top] = [toX(x * k, WORD_DEPTH), toY(y * k, WORD_DEPTH)]
      wordGoal[index] = clearOf(left, top, wide * unit, high * unit, 14)
      if (still) wordClear[index] = wordGoal[index]!
      word(
        id,
        left,
        top,
        size * unit,
        wordShown[index]! * named * (index === region ? 1 : wordNear) * Math.min(wordClear[index]!, wordGoal[index]!),
        wordLights[index]!,
      )
    })
    const names = n
    const drawNames = () => {
      words.use()
      gl.uniform2f(words.uniform('uSize'), width, height)
      bind(0, resources!.wordSheet, words, 'uWords')
      wordBatch.draw(gl.TRIANGLE_STRIP, 4, names)
    }
    // In the whole view they stand in front, so a passing bloom never takes a letter. Closer by they are in the space.
    const ahead = selected === null && pointed === null && camera.d > WORDS_FULL
    if (!ahead) drawNames()

    // Lines to the nearest strains
    n = 0
    const screen = strains.map((_, index) => {
      const sway = Math.sin(clock * 0.9 + phase[index]!) * SWAY * energy
      const z = at.z[index]!
      return {
        x: toX(at.x[index]!, z),
        y: toY(at.y[index]! + sway, z),
        r: scaleAt(z) * (1 + lift[index]!) * (0.86 + 0.14 * shown[index]!),
      }
    })
    if (owner !== null && lineShown > 0.01) {
      const from = screen[owner]!
      near(owner).forEach(({ index, score }, i) => {
        const to = screen[index]!
        const part = smooth(i * 0.09, 0.55 + i * 0.09, drawn)
        lineBatch.data.set(
          [
            from.x,
            from.y,
            to.x,
            to.y,
            3.5,
            selected === null ? (i % 2 ? 0.14 : -0.14) : 0,
            part * 1.01,
            lineShown,
            from.r * 0.9,
            to.r * 0.9,
            score === null ? 1 : 0,
            0,
          ],
          n++ * 12,
        )
      })
    }
    lines.use()
    gl.uniform2f(lines.uniform('uSize'), width, height)
    gl.uniform3f(lines.uniform('uInk'), ...GLOW)
    lineBatch.draw(gl.TRIANGLE_STRIP, (LINE_STEPS + 1) * 2, n)

    // All blooms at once, far ones first
    for (let index = 0; index < count; index++)
      keys[index] = at.z[index]! + lift[index]! * 30 + (shown[index]! > 0.9 && selected !== null ? 20 : 0)
    order.sort((a, b) => keys[a]! - keys[b]!)
    n = 0
    const columns = atlas.blooms.columns
    for (const index of order) {
      const { x, y, r } = screen[index]!
      if (x < -2 * r || y < -2 * r || x > width + 2 * r || y > height + 2 * r) continue
      const z = at.z[index]!
      const back = selected === null ? clamp((FRONT * 0.4 - z) / (FRONT * 0.4 - BACK), 0, 1) : 0
      const close = smooth(PASSING, PASSING * 0.6, camera.d - z)
      if (close === 1) continue
      const cell = cells[index]!
      const turn =
        Math.sin(clock * 0.6 + phase[index]! * 1.7) * 0.07 * energy + (index === owner ? -0.12 * lift[index]! : 0)
      bloomBatch.data.set(
        [
          x,
          y,
          r * birth * (settled() ? 1 : mix(1.28, 1, smooth(GATHER, GATHER + 1.2, time - delay[index]! * 0.5))),
          turn,
          cell % columns,
          Math.floor(cell / columns),
          shown[index]! * (1 - close),
          (1 - shown[index]!) * 1.6 + back * 0.7,
          // The nearer and the more pointed at, the brighter. Packed together in the opening they share the light.
          (0.34 + 0.9 * lift[index]! + clamp((z - BACK) / (FRONT - BACK), 0, 1) * 0.5) * mix(0.45, 1, bloomed),
          index === sharpOf ? sharpShown : 0,
          back * 0.5 * shown[index]!,
          0,
          ...colors[index]!,
          0,
        ],
        n++ * 16,
      )
    }
    blooms.use()
    gl.uniform2f(blooms.uniform('uSize'), width, height)
    gl.uniform1f(blooms.uniform('uRatio'), ratio)
    gl.uniform4f(blooms.uniform('uSheet'), columns, atlas.blooms.rows, atlas.blooms.pad, sheetCell)
    bind(0, resources!.sheet, blooms, 'uBlooms')
    bind(1, resources!.sharp, blooms, 'uSharp')
    bloomBatch.draw(gl.TRIANGLE_STRIP, 4, n)
    if (ahead) drawNames()

    // Strain names, as soon as the blooms are large enough to carry one
    n = 0
    if (selected === null && labelRects.length > 0) {
      // Blooms at the end of a line carry a percentage in this place.
      const marked = new Set(owner !== null && lineShown > 0.3 ? [owner, ...near(owner).map(({ index }) => index)] : [])
      for (let index = 0; index < count; index++) {
        const { x, y, r } = screen[index]!
        const [u, v, w, h] = labelRects[index]!
        const opacity =
          smooth(46, 54, r) *
          smooth(0.5, 1, shown[index]!) *
          (marked.has(index) ? 0 : 1) *
          named *
          clearOf(x, y + r * 1.02 + h / 2, w - 8, h - 6, 10)
        if (opacity < 0.01 || x + w < 0 || x - w > width || y + r + h < 0 || y > height) continue
        labelBatch.data.set(
          [
            x,
            y + r * 1.02 + h / 2,
            w / 2,
            h / 2,
            u / labelSize,
            v / labelHeight,
            w / labelSize,
            h / labelHeight,
            ...INK,
            opacity,
          ],
          n++ * 12,
        )
      }
      labels.use()
      gl.uniform2f(labels.uniform('uSize'), width, height)
      bind(0, resources!.labelSheet, labels, 'uWords')
      labelBatch.draw(gl.TRIANGLE_STRIP, 4, n)
    }
    follow(screen)
  }

  function bind(unit: number, texture: WebGLTexture, program: Program, name: string): void {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.uniform1i(program.uniform(name), unit)
  }

  /** Puts the HTML labels next to their blooms. */
  function follow(screen: { x: number; y: number; r: number }[]): void {
    const named = selected === null ? pointed : null
    if (named !== null) {
      // Read before anything is moved, so it costs no extra layout.
      const { offsetWidth: tagWidth, offsetHeight: tagHeight } = tag
      const { x, y, r } = screen[named]!
      const half = tagWidth / 2 + 12
      const middleX = clamp(x, half, Math.max(half, width - half))
      // The name takes the side where it covers fewer neighbours, as long as it stays on the screen.
      const covers = (side: number) =>
        near(named).filter(({ index }) => {
          const other = screen[index]!
          const far = (other.y + other.r - y) * side - r
          return Math.abs(other.x - middleX) < half && far > -20 && far < tagHeight + 30
        }).length
      const fits = y + r * 1.15 + tagHeight < height - insets.bottom
      const below = y - r * 1.15 - tagHeight < 64 || (fits && covers(1) < covers(-1))
      tag.style.transform = `translate(${middleX}px, ${below ? y + r * 1.15 : y - r * 1.15}px) translate(-50%, ${below ? 0 : -100}%)`
    }
    const focus = selected ?? pointed
    // Around an open strain the labels are wide and may not leave the screen. Widths are read before anything moves.
    const widths = chips.map((chip) => (selected === null ? 0 : (chip?.offsetWidth ?? 0)))
    near(focus).forEach(({ index }, i) => {
      const chip = chips[i]
      if (!chip) return
      const { x, y, r } = screen[index]!
      const visible = owner === focus ? smooth(0.5 + i * 0.09, 0.64 + i * 0.09, drawn) * lineShown : 0
      // Around an open strain the labels stand on the outside, so they never cover the one in the middle.
      const above = selected !== null && y < screen[selected]!.y - screen[selected]!.r
      const half = Math.min(width / 2, widths[i]! / 2 + (selected === null ? 0 : 8))
      chip.style.transform = `translate(${selected === null ? x : clamp(x, half, width - half)}px, ${y + r * (above ? -0.86 : 0.86)}px) translate(-50%, ${above ? -100 : 0}%)`
      chip.style.opacity = String(visible)
    })
  }

  // ---- Pictures
  let sheetCell = atlas.blooms.sheets[0]!
  let labelRects: [number, number, number, number][] = []
  const labelSize = 1024
  const labelHeight = 24 * Math.ceil(count / 5)

  /** Lays all strain names out on one sheet, in the type of the page. */
  function writeLabels(texture: WebGLTexture): void {
    const sheet = document.createElement('canvas')
    sheet.width = Math.round(labelSize * ratio)
    sheet.height = Math.round(labelHeight * ratio)
    const pen = sheet.getContext('2d')
    if (!pen) return
    pen.scale(ratio, ratio)
    pen.font = `600 15px ${getComputedStyle(host).fontFamily}`
    pen.textBaseline = 'middle'
    pen.fillStyle = '#f7fcf2'
    // A dark rim keeps a name readable where it crosses a light.
    pen.strokeStyle = 'rgba(3, 24, 13, 0.8)'
    pen.lineJoin = 'round'
    pen.lineWidth = 5
    let [x, y] = [0, 0]
    labelRects = strains.map(({ name }) => {
      const w = Math.ceil(pen.measureText(name).width) + 8
      if (x + w > labelSize) [x, y] = [0, y + 24]
      pen.strokeText(name, x + 4, y + 12)
      pen.fillText(name, x + 4, y + 12)
      const rect: [number, number, number, number] = [x, y, w, 22]
      x += w + 2
      return rect
    })
    fillTexture(gl, texture, sheet, { premultiply: true })
  }

  /** The light each strain throws on the ground: its leading terpene's colour, blended where regions meet. */
  function paintField(texture: WebGLTexture): void {
    const [w, h] = [128, 128]
    const data = new Uint8Array(w * h * 4)
    const lights = strains.map(({ region: of, position: [x, y, z] }) => {
      const scale = (HOME_DISTANCE - GROUND_DEPTH) / (HOME_DISTANCE - z)
      return { x: x * scale, y: y * scale, color: lightOf(regions[of]!.id) }
    })
    for (let row = 0; row < h; row++) {
      for (let column = 0; column < w; column++) {
        const px = ((column + 0.5) / w) * 2 * FIELD.x - FIELD.x
        const py = FIELD.y - ((row + 0.5) / h) * 2 * FIELD.y
        let [total, light, r, g, b] = [0, 0, 0, 0, 0]
        for (const { x, y, color } of lights) {
          const far = (px - x) ** 2 + (py - y) ** 2
          const weight = Math.exp(-far / 9)
          light += Math.exp(-far / 20)
          total += weight
          r += color[0] ** 2.2 * weight
          g += color[1] ** 2.2 * weight
          b += color[2] ** 2.2 * weight
        }
        const byte = (value: number) => Math.round(255 * (value / Math.max(total, 1e-6)) ** (1 / 2.2))
        data.set(
          [byte(r), byte(g), byte(b), Math.round(255 * (1 - Math.exp(-light * 0.26)) ** 1.35)],
          (row * w + column) * 4,
        )
      }
    }
    fillTexture(gl, texture, { data, width: w, height: h })
  }

  async function sharpen(index: number): Promise<void> {
    try {
      const picture = await loadBitmap(`/blooms/${strains[index]!.id}.webp`, abort.signal)
      if (selected !== index || !resources) return
      fillTexture(gl, resources.sharp, picture, { mipmaps: true })
      sharpOf = index
      sharpShown = 0
      wake()
    } catch {
      // The sheet's smaller picture stays.
    }
  }

  async function setup(): Promise<void> {
    resources = {
      ground: createProgram(gl, GROUND_VERTEX, GROUND_FRAGMENT),
      blooms: createProgram(gl, BLOOM_VERTEX, BLOOM_FRAGMENT),
      words: createProgram(gl, WORD_VERTEX, WORD_FRAGMENT),
      labels: createProgram(gl, WORD_VERTEX, LABEL_FRAGMENT),
      lines: createProgram(gl, LINE_VERTEX, LINE_FRAGMENT),
      bloomBatch: createBatch(gl, 4, count),
      wordBatch: createBatch(gl, 4, regions.length),
      labelBatch: createBatch(gl, 3, count),
      lineBatch: createBatch(gl, 3, 8),
      empty: gl.createVertexArray(),
      colors: gl.createTexture(),
      nebula: gl.createTexture(),
      sheet: gl.createTexture(),
      sharp: gl.createTexture(),
      wordSheet: gl.createTexture(),
      labelSheet: gl.createTexture(),
    }
    const mine = resources
    fillTexture(gl, mine.sharp, { data: new Uint8Array(4), width: 1, height: 1 })
    fillTexture(gl, mine.labelSheet, { data: new Uint8Array(4), width: 1, height: 1 })
    paintField(mine.colors)
    const clouds = createProgram(gl, GROUND_VERTEX, NEBULA_FRAGMENT)
    paintTexture(gl, mine.nebula, NEBULA_SIZE, () => {
      clouds.use()
      bind(0, mine.colors, clouds, 'uColors')
      gl.bindVertexArray(mine.empty)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    })
    gl.deleteProgram(clouds.handle)
    const [small, large] = atlas.blooms.sheets as [number, number]
    const [sheet, words] = await Promise.all([
      loadBitmap(`/galaxy/blooms-${small}.webp`, abort.signal),
      loadBitmap('/galaxy/words.webp', abort.signal),
    ])
    if (disposed || resources !== mine) return
    fillTexture(gl, mine.sheet, sheet, { mipmaps: true })
    fillTexture(gl, mine.wordSheet, words, { mipmaps: true })
    sheetCell = small
    ready = true
    wake()

    await document.fonts.ready
    if (disposed || resources !== mine) return
    writeLabels(mine.labelSheet)
    // A megabyte more is not ours to spend when the visitor saves data.
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return
    const big = await loadBitmap(`/galaxy/blooms-${large}.webp`, abort.signal)
    // Uploading the large sheet takes a moment, so it waits for the opening to end.
    while (!disposed && !settled()) await new Promise((next) => setTimeout(next, 200))
    if (disposed || resources !== mine) return
    fillTexture(gl, mine.sheet, big, { mipmaps: true })
    sheetCell = large
    wake()
  }

  const begin = () => {
    setup().catch((reason: unknown) => {
      if (disposed || (reason instanceof DOMException && reason.name === 'AbortError') || ready) return
      options.onFail()
    })
  }

  // ---- Input
  let drag: { x: number; y: number; moved: number; time: number } | null = null
  /** Where the hand has pulled the view, before the ends of the galaxy hold it back. */
  const pulled = { x: 0, y: 0 }
  const touches = new Map<number, { x: number; y: number }>()
  let pinch = 0

  const place = (event: PointerEvent | WheelEvent) => {
    const box = canvas.getBoundingClientRect()
    return { x: event.clientX - box.left, y: event.clientY - box.top }
  }

  function strainAt(x: number, y: number, reach: number): number | null {
    let best: number | null = null
    let least = Infinity
    for (let index = 0; index < count; index++) {
      if (region !== null && strains[index]!.region !== region && selected === null) continue
      if (selected !== null && index !== selected && !near(selected).some((entry) => entry.index === index)) continue
      const z = at.z[index]!
      if (camera.d - z < PASSING * 0.7) continue
      const r = scaleAt(z) * (1 + lift[index]!)
      const far = Math.hypot(toX(at.x[index]!, z) - x, toY(at.y[index]!, z) - y)
      if (far < Math.max(r, reach) && far / r < least) [best, least] = [index, far / r]
    }
    return best
  }

  function regionAt(x: number, y: number): number | null {
    if (camera.d < WORDS_FULL) return null
    const homeScale = HOME_DISTANCE / (HOME_DISTANCE - WORD_DEPTH)
    const k = scaleAt(WORD_DEPTH) / homeScale
    const found = regions.findIndex(
      ({ word }, index) =>
        wordGoal[index]! > 0.5 &&
        Math.abs(toX(word.x / homeScale, WORD_DEPTH) - x) < (word.width * k) / 2 &&
        Math.abs(toY(word.y / homeScale, WORD_DEPTH) - y) < (word.height * k) / 2,
    )
    return found < 0 ? null : found
  }

  function skip(): void {
    if (opening !== null && opening < GATHER) opening = GATHER
  }

  function setPointed(index: number | null): void {
    if (index === pointed) return
    pointed = index
    options.onPoint(index)
    wake()
  }

  function onDown(event: PointerEvent): void {
    skip()
    const spot = place(event)
    touches.set(event.pointerId, spot)
    canvas.setPointerCapture(event.pointerId)
    // The camera finds its place first. A press only hurries the opening on.
    if (!settled()) return
    flight = null
    Object.assign(aim, camera)
    Object.assign(pulled, { x: camera.x, y: camera.y })
    Object.assign(speed, { x: 0, y: 0 })
    drag = { ...spot, moved: touches.size > 1 ? 99 : 0, time: event.timeStamp }
    pinch = 0
    wake()
  }

  function onMove(event: PointerEvent): void {
    const spot = place(event)
    pointer.x = spot.x / width
    pointer.y = spot.y / height
    if (!touches.has(event.pointerId)) {
      if (event.pointerType !== 'touch' && settled()) {
        const index = strainAt(spot.x, spot.y, 14)
        canvas.style.cursor =
          index !== null || (selected === null && regionAt(spot.x, spot.y) !== null) ? 'pointer' : ''
        setPointed(index)
      }
      wake()
      return
    }
    touches.set(event.pointerId, spot)
    if (!drag) return
    const points = [...touches.values()]
    const centre = {
      x: points.reduce((sum, { x }) => sum + x, 0) / points.length,
      y: points.reduce((sum, { y }) => sum + y, 0) / points.length,
    }
    const wide = points.length > 1 ? Math.hypot(points[0]!.x - points[1]!.x, points[0]!.y - points[1]!.y) : 0
    if (wide > 0 && pinch === 0) {
      // The second finger just landed: measure from here.
      pinch = wide
      Object.assign(drag, centre)
      return
    }
    const [dx, dy] = [centre.x - drag.x, centre.y - drag.y]
    drag.moved += Math.hypot(dx, dy)
    Object.assign(drag, centre)
    if (drag.moved < 6) return
    if (pointed !== null && event.pointerType === 'touch') setPointed(null)
    const seconds = Math.max(0.008, (event.timeStamp - drag.time) / 1000)
    drag.time = event.timeStamp
    speed.x = mix(speed.x, clamp(dx / seconds, -900, 900), 0.35)
    speed.y = mix(speed.y, clamp(dy / seconds, -900, 900), 0.35)
    const k = scaleAt(0)
    pulled.x -= dx / k
    pulled.y += dy / k
    if (wide > 0) {
      Object.assign(aim, pulled)
      zoomAt(wide / pinch, centre.x, centre.y)
      Object.assign(pulled, { x: aim.x, y: aim.y })
      pinch = wide
    }
    stretch()
    canvas.style.cursor = 'grabbing'
    wake()
  }

  function onUp(event: PointerEvent): void {
    touches.delete(event.pointerId)
    pinch = 0
    const spot = place(event)
    const held = drag
    if (touches.size > 0) {
      drag = { ...[...touches.values()][0]!, moved: 99, time: event.timeStamp }
      return
    }
    drag = null
    canvas.style.cursor = ''
    // A finger that stopped before it lifted does not throw the view.
    if (!held || still || event.timeStamp - held.time > 90) Object.assign(speed, { x: 0, y: 0 })
    // Nothing stays pulled past the end, and an open strain comes back to its place.
    if (selected === null) hold()
    else if (held && held.moved >= 6) {
      const [x, y] = strains[selected]!.position
      Object.assign(aim, { x, y })
      Object.assign(speed, { x: 0, y: 0 })
    }
    if (held && held.moved < 6 && event.type === 'pointerup' && settled()) {
      const index = strainAt(spot.x, spot.y, event.pointerType === 'touch' ? 24 : 14)
      if (index !== null) options.onSelect(index)
      else if (selected !== null) options.onSelect(null)
      else {
        const word = regionAt(spot.x, spot.y)
        if (word !== null) options.onRegion(word)
        else setPointed(null)
      }
    }
    wake()
  }

  function onWheel(event: WheelEvent): void {
    event.preventDefault()
    skip()
    const lines = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? height : 1
    const { x, y } = place(event)
    zoomAt(Math.exp(clamp(-event.deltaY * lines, -240, 240) * (event.ctrlKey ? 0.01 : 0.0016)), x, y)
  }

  const onLeave = (event: PointerEvent) => {
    if (event.pointerType !== 'touch' && !drag) setPointed(null)
  }

  /** Sets the number of pixels: never more than a phone or a laptop can fill sixty times a second. */
  function sharpness(): void {
    const most = Math.sqrt(MAX_PIXELS / (width * height))
    ratio = Math.max(Math.min(window.devicePixelRatio || 1, MAX_RATIO, most) * detail, Math.min(1, most))
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
  }

  function resize(): void {
    const box = host.getBoundingClientRect()
    if (box.width === 0 || box.height === 0) return
    const first = width === 1
    insets = options.insets()
    taken = options.taken()
    width = box.width
    height = box.height
    sharpness()
    const { w, h } = usable()
    focal = Math.min(w / span.x, h / span.y) * HOME_DISTANCE
    if (first || still) {
      Object.assign(middle, { x: width / 2, y: height / 2 })
      Object.assign(lamp, { x: width / 2, y: height / 2, w: width * 0.6, h: height * 0.74 })
    }
    if (selected !== null) frameSelected()
    wake()
  }

  function frameSelected(): void {
    const [x, y] = strains[selected!]!.position
    insets = options.insets()
    fly({ x, y, d: focal / openUnit() })
  }

  const watcher = new ResizeObserver(resize)
  watcher.observe(host)
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointercancel', onUp)
  canvas.addEventListener('pointerleave', onLeave)
  canvas.addEventListener('wheel', onWheel, { passive: false })
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault()
    resources = null
    ready = false
  })
  canvas.addEventListener('webglcontextrestored', begin)
  const onVisible = () => {
    last = 0
    if (!document.hidden) schedule()
  }
  document.addEventListener('visibilitychange', onVisible)
  shown.fill(1)
  wordShown.fill(1)
  wordClear.fill(1)
  wordGoal.fill(1)
  resize()
  begin()

  let before: typeof camera | null = null
  return {
    start: () => {
      opening ??= selected === null ? 0 : Infinity
      wake()
    },
    point: (index) => {
      if (index === pointed) return
      pointed = index
      if (index !== null && selected === null) {
        // Keys can lead out of view, so the view follows.
        const { x, y, w, h } = usable()
        const [bx, by, bz] = strains[index]!.position
        const [sx, sy] = [toX(bx, bz), toY(by, bz)]
        if (Math.abs(sx - x) > w * 0.4 || Math.abs(sy - y) > h * 0.36) fly({ x: bx, y: by })
      }
      wake()
    },
    select: (index) => {
      if (index === selected) return
      if (selected === null && index !== null) before = { ...aim }
      selected = index
      insets = options.insets()
      if (opening !== null && !settled()) {
        opening = Infinity
        if (!opened) {
          opened = true
          options.onOpen()
        }
      }
      arrange()
      if (index === null) {
        fly(before ?? { ...centre, d: HOME_DISTANCE })
        before = null
      } else {
        frameSelected()
        void sharpen(index)
      }
      wake()
    },
    filter: (wanted) => {
      region = wanted
      if (selected !== null) return wake()
      if (wanted === null) return goHome()
      const { word } = regions[wanted]!
      const k = (HOME_DISTANCE - WORD_DEPTH) / HOME_DISTANCE
      const corner = (side: number, end: number) => ({
        at: [(word.x + (side * word.width) / 2) * k, (word.y + (end * word.height) / 2) * k, WORD_DEPTH] as const,
        margin: 0.3,
      })
      const members = strains
        .filter((strain) => strain.region === wanted)
        .map(({ position }) => ({ at: position, margin: 1.5 }))
      fly(closest([...members, corner(-1, -1), corner(1, 1)]))
    },
    zoom: (factor) => {
      const { x, y } = middle
      const d = clamp(aim.d / factor, NEAREST, FURTHEST)
      if (still) zoomAt(factor, x, y)
      else fly({ d })
    },
    home: goHome,
    resize,
    refresh: () => {
      taken = options.taken()
      wake()
    },
    dispose: () => {
      disposed = true
      cancelAnimationFrame(frame)
      abort.abort()
      watcher.disconnect()
      document.removeEventListener('visibilitychange', onVisible)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      canvas.remove()
    },
  }
}

/** Places on a ball, sorted by leading terpene from top to bottom like the petals of a real bloom. */
function onSphere({ strains }: Galaxy): [number, number, number][] {
  const sorted = strains.map((_, index) => index).sort((a, b) => strains[a]!.region - strains[b]!.region || a - b)
  const places = new Array<[number, number, number]>(strains.length)
  sorted.forEach((index, i) => {
    const y = 1 - (2 * (i + 0.5)) / strains.length
    const around = i * Math.PI * (3 - Math.sqrt(5))
    const r = Math.sqrt(1 - y * y)
    places[index] = [Math.cos(around) * r, y, Math.sin(around) * r]
  })
  return places
}
