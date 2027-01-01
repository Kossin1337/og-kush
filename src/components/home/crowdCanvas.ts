import { huddle } from './huddle'
import type { PaperResult } from '@/lib/paperResult'
import { isTiny, placeboFrom, type Trial } from './trials'

/** The marks are dark on light ground and light on dark ground. This is how light, per result: see the grounds in Crowd.module.scss. */
const LIGHT: Record<PaperResult, number> = { null: 1, mixed: 1, safety: 0, effect: 0, measured: 0 }
const SHADES = Array.from({ length: 11 }, (_, i) => {
  const mix = (dark: number, light: number) => Math.round(dark + ((light - dark) * i) / 10)
  return `rgb(${mix(6, 247)} ${mix(48, 252)} ${mix(26, 242)})`
})

interface Person {
  trial: number
  /** Place within the trial. */
  index: number
  /** Three steady random numbers. */
  a: number
  b: number
  c: number
  // Where it was when the last move began, and where it was drawn last.
  fromX: number
  fromY: number
  fromSize: number
  x: number
  y: number
  size: number
}

const noise = (n: number) => {
  const value = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return value - Math.floor(value)
}
const clamp = (t: number) => Math.min(1, Math.max(0, t))
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2)
const land = (t: number) => 1 - (1 - t) ** 3
/** Falls, hits the ground and springs up once. */
const drop = (t: number) => (t < 0.62 ? (t / 0.62) ** 2 : 1 - 0.1 * (1 - ((t - 0.81) / 0.19) ** 2))

/**
 * A change of trial runs by the clock, however fast someone scrolls: the old crowd leaves, a hard edge wipes the next
 * colour and its words over the window, then the new crowd comes in. In milliseconds.
 */
const LEAVE = { spread: 130, time: 300 }
const WIPE = { start: 240, time: 420 }
const ENTER = { start: 560, spread: 480, time: 520 }
const LANDED = ENTER.start + ENTER.spread + ENTER.time
const DONE = LANDED + 400

/** How long each scene holds: the number, the trials, and the last one, which also has the way out. */
const HOLD = { number: 0.4, first: 0.9, trial: 1, last: 0.65 }
export const holds = (trials: number): number[] =>
  Array.from({ length: trials + 1 }, (_, scene) => (scene === 0 ? HOLD.number : scene === trials ? HOLD.last : scene === 1 ? HOLD.first : HOLD.trial))

/** Diameter of a mark in a trial with a very small effect, as a part of the usual one. */
export const TINY = 0.5

/** From the edge of a group to the ring around it, and the stroke of the ring, in marks. */
export const RING = { gap: 1, stroke: 0.3 }

const SET_AT = 12

/** Points that fill the ink of `text` evenly, as many as there are people. Positions run from 0 to 1 over the element. */
function inkSpots(element: HTMLElement, count: number): { spots: [number, number][]; gap: number } {
  const { width, height } = element.getBoundingClientRect()
  const style = getComputedStyle(element)
  const sheet = document.createElement('canvas')
  sheet.width = Math.max(1, Math.round(width))
  sheet.height = Math.max(1, Math.round(height * 1.3))
  const ctx = sheet.getContext('2d', { willReadFrequently: true })!
  // Set small and then enlarged: the face has sturdier strokes at small sizes, and hairlines are too thin to stand in.
  const scale = parseFloat(style.fontSize) / SET_AT
  ctx.scale(scale, scale)
  ctx.font = `900 ${SET_AT}px ${style.fontFamily}`
  const text = element.textContent ?? ''
  const measured = ctx.measureText(text)
  const wide = Math.min(1, (width / scale) * 0.98 / measured.width)
  ctx.scale(wide, 1)
  ctx.fillText(
    text,
    (width / scale / wide - measured.width) / 2,
    (height / scale + measured.actualBoundingBoxAscent - measured.actualBoundingBoxDescent) / 2,
  )
  const pixels = ctx.getImageData(0, 0, sheet.width, sheet.height).data
  const inked = (x: number, y: number) => (pixels[(Math.round(y) * sheet.width + Math.round(x)) * 4 + 3] ?? 0) > 128
  const grid = (gap: number) => {
    const found: [number, number][] = []
    for (let row = 0, y = gap / 2; y < sheet.height; row++, y += gap * 0.866) {
      for (let x = row % 2 ? gap / 2 : gap; x < sheet.width; x += gap) if (inked(x, y)) found.push([x, y])
    }
    return found
  }
  let [low, high] = [1, 60]
  for (let i = 0; i < 18; i++) {
    const middle = (low + high) / 2
    if (grid(middle).length >= count) low = middle
    else high = middle
  }
  const all = grid(low)
  const spots = Array.from({ length: count }, (_, i): [number, number] => {
    const [x, y] = all[Math.floor((i * all.length) / count)] ?? [width / 2, height / 2]
    return [x / width, y / height]
  })
  return { spots, gap: low }
}

export interface Crowd {
  /** Draws one frame. Returns false when nothing moves any more. */
  frame: (now: number) => boolean
  resize: () => void
  point: (x: number, y: number) => void
}

interface Boxes {
  number: HTMLElement
  /** Scrolls through the window while the scenes stand still in it. */
  track: HTMLElement
  /** The number, then the trials that are told, one over the other. */
  scenes: HTMLElement[]
  steps: HTMLElement[]
  all: HTMLElement[]
}

/** A way in or out of the window that does not cross the words. */
type Way = 'sky' | 'floor' | 'left' | 'right' | 'both'

/**
 * Every person in every trial as one mark on a canvas that stays in the window: first in the big number, then trial by
 * trial, then all at once. Whoever is not being talked about waits along the bottom edge.
 */
export function createCrowd(canvas: HTMLCanvasElement, trials: Trial[], boxes: Boxes): Crowd {
  const ctx = canvas.getContext('2d')!
  const people: Person[] = trials.flatMap(({ people }, trial) =>
    Array.from({ length: people }, (_, index) => ({ trial, index, a: 0, b: 0, c: 0, fromX: 0, fromY: 0, fromSize: 0, x: 0, y: 0, size: 0 })),
  )
  people.forEach((person, i) => Object.assign(person, { a: noise(i), b: noise(i + 5000), c: noise(i + 9000) }))
  // Who stands where in the number has nothing to do with the trial they were in.
  const inNumber = people.map((_, i) => i).sort((i, j) => people[i]!.c - people[j]!.c)
  const huddles = trials.map(({ groups }) => huddle(groups))
  const featured = boxes.steps.map((box) => Number(box.dataset.trial))
  const lightOf = (at: number) => (at > 0 ? LIGHT[trials[featured[at - 1]!]!.result] : 0)
  const lengths = holds(boxes.steps.length)
  const total = lengths.reduce((sum, length) => sum + length, 0)

  let width = 0
  let height = 0
  let ratio = 1
  /** Diameter of one person in the trials that are told. The same in all of them, so that ten people look like few. */
  let unit = 1
  let ink = { spots: [] as [number, number][], gap: 1 }
  let ways: Way[] = []
  /** 0 is the number, then one per trial. */
  let scene = -1
  let before = 0
  let began = 0
  /** When each trial began to gather in the overview. 0 while its place is out of sight. */
  const gathered = trials.map(() => 0)
  const pointer = { x: -999, y: -999, force: 0, goal: 0 }

  const resize = () => {
    width = canvas.clientWidth
    height = canvas.clientHeight
    ratio = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    ink = inkSpots(boxes.number, people.length)
    unit = Math.min(
      ...boxes.steps.map((box, step) => {
        const { took, substance } = trials[featured[step]!]!
        const { width: across, height: tall } = huddles[featured[step]!]!
        const ring = substance === 'cannabis' ? 0 : RING.gap * 2 + RING.stroke
        // What they took stands below them.
        return Math.min(box.clientWidth / (across + ring), (box.clientHeight - (took.length > 0 ? 64 : 0)) / ((ring > 0 ? Math.max(tall, across) : tall) + ring))
      }),
    )
    boxes.steps.forEach((box) => box.style.setProperty('--person', `${unit}px`))
    ways = boxes.steps.map((box) => {
      const own = box.getBoundingClientRect()
      const words = [...box.parentElement!.children].filter((part) => part !== box).map((part) => part.getBoundingClientRect())
      const beside = words.filter(({ left, right }) => right > own.left + 8 && left < own.right - 8)
      if (beside.some(({ top }) => top >= own.bottom - 8)) return 'sky'
      if (beside.length > 0) return 'floor'
      const [left, right] = [words.every((word) => word.left >= own.right - 8), words.every((word) => word.right <= own.left + 8)]
      return left ? 'left' : right ? 'right' : 'both'
    })
  }

  const currentScene = () => {
    const { top, height: tall } = boxes.track.getBoundingClientRect()
    let along = (-top / Math.max(1, tall - boxes.track.firstElementChild!.clientHeight)) * total
    return lengths.findIndex((length, at) => (along -= length) < 0 || at === lengths.length - 1)
  }

  const frame = (now: number) => {
    const next = currentScene()
    const first = scene === -1
    if (next !== scene) {
      before = first ? next : scene
      scene = next
      // Nothing to watch for someone who jumped past all of it.
      const { top, bottom } = boxes.track.getBoundingClientRect()
      began = first || bottom < height * 0.5 || top > height * 0.5 ? -1e6 : now
      boxes.scenes.forEach((element, at) => {
        element.toggleAttribute('data-on', at === scene)
        element.toggleAttribute('data-was', at === before && before !== scene)
      })
      boxes.track.toggleAttribute('data-back', scene < before)
      for (const person of people) Object.assign(person, { fromX: person.x, fromY: person.y, fromSize: person.size })
    }
    const since = now - began
    const wiped = ease(clamp((since - WIPE.start) / WIPE.time))
    boxes.track.style.setProperty('--wipe', `${wiped}`)
    // The words under a group wait until everyone in it has arrived, so that no mark passes through them.
    boxes.track.style.setProperty('--told', `${clamp((since - LANDED) / 250)}`)
    const top = canvas.getBoundingClientRect().top
    const track = boxes.track.getBoundingClientRect()
    // They wait on the lower edge of the stretch that stands still, so they come and go with it.
    const edge = height + Math.max(0, track.top) + Math.min(0, track.bottom - height)
    /** The light a mark needs on the colour that lies under it while the edge passes. */
    const back = scene < before
    const pin = boxes.track.firstElementChild!.getBoundingClientRect()
    const front = pin.top - top + (back ? wiped : 1 - wiped) * pin.height
    const under = (y: number) => ((back ? y < front : y > front) || wiped === 1 ? lightOf(scene) : lightOf(before))

    const numberBox = scene === 0 ? boxes.number.getBoundingClientRect() : null
    const step = scene - 1
    const stepBox = step >= 0 ? boxes.steps[step]!.getBoundingClientRect() : null
    const wayOut = before > 0 && ways[before - 1] === 'sky' ? 'sky' : 'floor'
    const wayIn = step >= 0 ? ways[step]! : 'floor'
    const small = width < 768

    let moving = since < DONE
    pointer.force += (pointer.goal - pointer.force) * 0.12
    if (Math.abs(pointer.goal - pointer.force) > 0.01) moving = true

    const places = boxes.all.map((box, trial) => {
      const place = box.getBoundingClientRect()
      if (place.top > height) gathered[trial] = 0
      else if (gathered[trial] === 0) gathered[trial] = first ? -1e6 : now
      return place
    })

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    ctx.clearRect(0, 0, width, height)

    /** `limit`: the pointer may not push a mark below it, because words stand there. */
    const mark = (x: number, y: number, size: number, light: number, show: PaperResult | 'plain' | 'placebo', limit = Infinity) => {
      if (size < 0.2 || y < -20 || y > height + 20) return
      if (pointer.force > 0.01) {
        const [dx, dy] = [x - pointer.x, y - pointer.y]
        const away = Math.hypot(dx, dy) || 1
        const push = Math.max(0, 1 - away / 130) ** 2 * 70 * pointer.force
        x += (dx / away) * push
        y = Math.min(y + (dy / away) * push, Math.max(y, limit - size / 2))
      }
      const r = size / 2
      ctx.fillStyle = ctx.strokeStyle = SHADES[light * 10]!
      ctx.beginPath()
      if (show === 'safety') {
        ctx.moveTo(x, y - r * 1.05)
        ctx.lineTo(x + r, y + r * 0.8)
        ctx.lineTo(x - r, y + r * 0.8)
        ctx.fill()
      } else if (show === 'null') {
        ctx.lineWidth = r * 0.42
        ctx.arc(x, y, r * 0.79, 0, 7)
        ctx.stroke()
      } else if (show === 'placebo') {
        // Never thicker than the mark itself: an arc with a radius below 0 throws and would end the drawing.
        const line = Math.min(r, Math.max(r * 0.28, 0.7))
        ctx.lineWidth = line
        ctx.arc(x, y, Math.max(0, r - line / 2), 0, 7)
        ctx.stroke()
      } else if (show === 'mixed') {
        ctx.lineWidth = r * 0.3
        ctx.arc(x, y, r * 0.85, 0, 7)
        ctx.stroke()
        ctx.beginPath()
        ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2)
        ctx.fill()
      } else {
        ctx.arc(x, y, r, 0, 7)
        ctx.fill()
      }
    }

    people.forEach((person, i) => {
      const { trial, index, a, b, c } = person
      const { people: many, marked, result } = trials[trial]!
      const spoken = step >= 0 && featured[step] === trial
      const wasSpoken = before === 0 || featured[before - 1] === trial
      const outside = wayOut === 'sky' ? -30 : height + 30

      // The old crowd goes straight up or down, out of the window.
      if (wasSpoken && before !== scene) {
        const t = clamp((since - c * LEAVE.spread) / LEAVE.time)
        if (t < 1) {
          person.x = person.fromX
          person.y = person.fromY + (outside - person.fromY) * t ** 2
          person.size = person.fromSize
          mark(person.x, person.y, person.size, under(person.y), 'plain')
          return
        }
      }

      if (numberBox || spoken) {
        let to: [x: number, y: number, size: number]
        if (numberBox) {
          const [u, v] = ink.spots[inNumber[i]!]!
          to = [numberBox.left + u * numberBox.width, numberBox.top - top + v * numberBox.height, ink.gap * 0.84]
        } else {
          const [x, y] = huddles[trial]!.spots[index]!
          to = [stepBox!.left + stepBox!.width / 2 + x * unit, stepBox!.top - top + stepBox!.height / 2 + y * unit, unit * 0.9]
        }
        const way = wayIn === 'both' ? (index % 2 ? 'sky' : 'floor') : wayIn
        const order = numberBox ? c : way === 'sky' ? a : index / many
        const t = clamp((since - ENTER.start - order * ENTER.spread) / ENTER.time)
        // In a straight line through its own column.
        const [x, y] = way === 'sky' ? [to[0], -20 - b * 90] : way === 'left' ? [-20, to[1]] : way === 'right' ? [width + 20, to[1]] : [to[0], height + 20]
        const left = 1 - (way === 'sky' ? drop(t) : land(t))
        person.x = to[0] + (x - to[0]) * left
        person.y = to[1] + (y - to[1]) * left
        person.size = t > 0 ? to[2] : 0
        // Where the source counts some people apart, they stand out and the rest step back.
        const apart = spoken && marked > 0
        const show = numberBox ? 'plain' : index >= placeboFrom(trials[trial]!) ? 'placebo' : apart ? (index < marked ? 'safety' : 'plain') : result
        const limit = stepBox && since > LANDED ? stepBox.top - top + stepBox.height / 2 + (huddles[trial]!.height / 2) * unit : Infinity
        mark(person.x, person.y, person.size * (apart ? (show === 'safety' ? 1.5 : 0.62) : 1), under(person.y), show, limit)
        return
      }

      // Everyone else waits, and sinks out of sight once their trial gathers below.
      const rise = wasSpoken && before !== scene ? land(clamp((since - LEAVE.spread - LEAVE.time - a * 300) / 350)) : 1
      const sunk = gathered[trial] ? clamp((now - gathered[trial]!) / 300) : 0
      const depth = b ** 2.2 * (small ? 34 : 64)
      person.x = a * width
      person.y = edge + 2 - depth + (depth + 12) * (1 - rise * (1 - sunk))
      person.size = (small ? 2.5 : 4) * (1 + c * 0.5)
      if (person.y > edge + 4) return
      ctx.globalAlpha = 0.45
      mark(person.x, person.y, person.size, under(person.y), 'plain')
      ctx.globalAlpha = 1
    })

    /** Cannabis has no ring, terpenes with it a broken one, and trials without cannabis a whole one. */
    const ring = (trial: number, x: number, y: number, one: number, light: number, alpha: number) => {
      const { substance } = trials[trial]!
      if (substance === 'cannabis' || alpha <= 0) return
      const radius = Math.max(0, (huddles[trial]!.width / 2 + RING.gap) * one)
      ctx.globalAlpha = alpha
      ctx.strokeStyle = SHADES[light * 10]!
      ctx.lineWidth = RING.stroke * one
      ctx.setLineDash(substance === 'both' ? [(radius * Math.PI) / 9] : [])
      ctx.beginPath()
      ctx.arc(x, y, radius, 0, Math.PI * 2)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.globalAlpha = 1
    }
    if (stepBox) {
      const settled = clamp((since - ENTER.start - ENTER.spread - ENTER.time * 0.7) / 300)
      ring(featured[step]!, stepBox.left + stepBox.width / 2, stepBox.top - top + stepBox.height / 2, unit, lightOf(scene), settled)
    }

    // The overview: every trial opens from its middle when its place comes into the window.
    places.forEach((box, trial) => {
      if (!gathered[trial] || box.bottom < -20) return
      const own = trials[trial]!
      const since = now - gathered[trial]!
      if (since < 1000) moving = true
      const { spots, width: across } = huddles[trial]!
      const one = box.width / across
      const [x, y] = [box.left + box.width / 2, box.top - top + box.height / 2]
      spots.forEach(([dx, dy], index) => {
        const t = land(clamp((since - (index / spots.length) * 400) / 450))
        mark(x + dx * one * t, y + dy * one * t, t * one * 0.9 * (isTiny(own) ? TINY : 1), LIGHT[own.result], index >= placeboFrom(own) ? 'placebo' : own.result)
      })
      ring(trial, x, y, one, LIGHT[own.result], clamp((since - 600) / 300))
    })
    return moving
  }

  resize()
  return {
    frame,
    resize,
    point: (x, y) => {
      pointer.goal = x < 0 ? 0 : 1
      if (x < 0) return
      pointer.x = x
      pointer.y = y - canvas.getBoundingClientRect().top
    },
  }
}
