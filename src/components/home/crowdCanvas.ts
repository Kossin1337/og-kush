import { huddle } from './huddle'
import type { PaperResult } from '@/lib/paperResult'
import { isTiny, type Trial } from './trials'

/** The marks are dark on light ground and light on dark ground. This is how light, per result: see the grounds in Crowd.module.scss. */
const LIGHT: Record<PaperResult, number> = { null: 1, mixed: 1, safety: 0, effect: 0, measured: 0 }
const SHADES = Array.from({ length: 11 }, (_, i) => {
  const mix = (dark: number, light: number) => Math.round(dark + ((light - dark) * i) / 10)
  return `rgb(${mix(6, 247)} ${mix(48, 252)} ${mix(26, 242)})`
})

interface Spot {
  x: number
  y: number
  /** Diameter of the mark. */
  size: number
  /** 0 is dark, 1 is light. */
  light: number
}

interface Person {
  trial: number
  /** Place within the trial. */
  index: number
  /** Three steady random numbers. */
  a: number
  b: number
  c: number
  // Where it was when the last move began, relative to where it is going.
  fromX: number
  fromY: number
  fromSize: number
  fromLight: number
  delay: number
  // Where it was drawn last.
  x: number
  y: number
  size: number
  light: number
}

const noise = (n: number) => {
  const value = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return value - Math.floor(value)
}
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2)
/** Falls, hits the ground and springs up once. */
const drop = (t: number) => (t < 0.62 ? (t / 0.62) ** 2 : 1 - 0.1 * (1 - ((t - 0.81) / 0.19) ** 2))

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
  /** Scrolls through the window while the trials stand still in it. */
  track: HTMLElement
  steps: HTMLElement[]
  all: HTMLElement[]
}

/**
 * Every person in every trial as one mark on a canvas that stays in the window. The marks belong to boxes in the page:
 * first the big number, then the trial being read, then the place of each trial in the overview. Scrolling carries the
 * boxes, and the marks with them. Whoever is not being talked about waits along the bottom edge.
 */
export function createCrowd(canvas: HTMLCanvasElement, trials: Trial[], boxes: Boxes, onStep: (step: number) => void): Crowd {
  const ctx = canvas.getContext('2d')!
  const people: Person[] = trials.flatMap(({ people }, trial) =>
    Array.from({ length: people }, (_, index) => ({ trial, index, a: 0, b: 0, c: 0, fromX: 0, fromY: 0, fromSize: 0, fromLight: 0, delay: 0, x: 0, y: 0, size: 0, light: 0 })),
  )
  people.forEach((person, i) => Object.assign(person, { a: noise(i), b: noise(i + 5000), c: noise(i + 9000) }))
  // Who stands where in the number has nothing to do with the trial they were in.
  const inNumber = people.map((_, i) => i).sort((i, j) => people[i]!.c - people[j]!.c)
  const huddles = trials.map(({ groups }) => huddle(groups))
  const featured = boxes.steps.map((box) => Number(box.dataset.trial))
  const places = boxes.steps.map((box) => box.dataset.place)

  let width = 0
  let height = 0
  let ratio = 1
  /** Diameter of one person in the trials that are told. The same in all of them, so that ten people look like few. */
  let unit = 1
  let ink = { spots: [] as [number, number][], gap: 1 }
  let scene = -1
  let began = 0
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
        const { groups, substance } = trials[featured[step]!]!
        const { width: across, height: tall } = huddles[featured[step]!]!
        const ring = substance === 'cannabis' ? 0 : RING.gap * 2 + RING.stroke
        // Two groups have their names below them.
        return Math.min(box.clientWidth / (across + ring), (box.clientHeight - (groups.length > 1 && width >= 768 ? 64 : 0)) / (tall + ring))
      }),
    )
    boxes.steps.forEach((box) => box.style.setProperty('--person', `${unit}px`))
  }

  /** 0 is the number, then one per step, then the overview. */
  const currentScene = () => {
    if (boxes.all[0]!.getBoundingClientRect().top < height * 0.9) return boxes.steps.length + 1
    const { top, height: tall } = boxes.track.getBoundingClientRect()
    if (top > height * 0.45) return 0
    // The stretch in which the trials stand still, in equal parts. The first one also has the way in.
    const along = -top / Math.max(1, tall - height)
    return 1 + Math.min(boxes.steps.length - 1, Math.max(0, Math.floor(along * (boxes.steps.length - 0.4) + 0.4)))
  }

  const frame = (now: number) => {
    const next = currentScene()
    const first = scene === -1
    const changed = next !== scene
    if (changed) {
      scene = next
      began = first ? -1e6 : now
      onStep(Math.min(boxes.steps.length, Math.max(1, scene)) - 1)
    }
    const end = boxes.steps.length + 1
    const numberBox = scene === 0 ? boxes.number.getBoundingClientRect() : null
    const step = scene > 0 && scene < end ? scene - 1 : -1
    const stepBox = step >= 0 ? boxes.steps[step]!.getBoundingClientRect() : null
    const ground = step >= 0 ? LIGHT[trials[featured[step]!]!.result] : 0
    const allBoxes = scene === end ? boxes.all.map((box) => box.getBoundingClientRect()) : null
    const top = canvas.getBoundingClientRect().top

    // They wait on the lower edge of the stretch that stands still, so they come and go with it.
    const track = boxes.track.getBoundingClientRect()
    const edge = height + Math.max(0, track.top) + Math.min(0, track.bottom - height)

    const goal = (person: Person, i: number): Spot => {
      if (numberBox) {
        const [u, v] = ink.spots[inNumber[i]!]!
        return { x: numberBox.left + u * numberBox.width, y: numberBox.top - top + v * numberBox.height, size: ink.gap * 0.84, light: 0 }
      }
      if (stepBox && featured[step] === person.trial) {
        const [x, y] = huddles[person.trial]!.spots[person.index]!
        return { x: stepBox.left + stepBox.width / 2 + x * unit, y: stepBox.top - top + stepBox.height / 2 + y * unit, size: unit * 0.9, light: ground }
      }
      if (allBoxes) {
        const box = allBoxes[person.trial]!
        const one = box.width / huddles[person.trial]!.width
        const [x, y] = huddles[person.trial]!.spots[person.index]!
        return { x: box.left + box.width / 2 + x * one, y: box.top - top + box.height / 2 + y * one, size: one * 0.9 * (isTiny(trials[person.trial]!) ? TINY : 1), light: LIGHT[trials[person.trial]!.result] }
      }
      const small = width < 768 ? 2.5 : 4
      return { x: person.a * width, y: edge + 2 - person.b ** 2.2 * (width < 768 ? 34 : 64), size: small + person.c * small * 0.5, light: ground }
    }

    /** Every trial comes on in its own way, which goes with where it stands. */
    const arrive = (person: Person, to: Spot) => {
      const order = person.index / trials[person.trial]!.people
      const from = (x: number, y: number, delay: number) => Object.assign(person, { fromX: x - to.x, fromY: y - to.y, fromSize: to.size, fromLight: to.light, delay })
      const place = places[step]
      // One behind the other, in from the side.
      if (place === 'right') from(width + 20, edge - 12, order * 750)
      // Out of the sky.
      if (place === 'top') from(to.x, -20 - person.b * 160, person.a * 550)
      // Straight up from the floor.
      if (place === 'bottom') from(to.x + (person.c - 0.5) * 160, edge, order * 500)
      // From all sides at once.
      if (place === 'middle') from(to.x + Math.cos(order * 6.283) * width * 0.6, to.y + Math.sin(order * 6.283) * width * 0.6, order * 350)
    }

    let moving = false
    pointer.force += (pointer.goal - pointer.force) * 0.12
    if (Math.abs(pointer.goal - pointer.force) > 0.01) moving = true

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    ctx.clearRect(0, 0, width, height)
    people.forEach((person, i) => {
      const to = goal(person, i)
      if (changed) {
        person.fromX = first ? 0 : person.x - to.x
        person.fromY = first ? 0 : person.y - to.y
        person.fromSize = first ? to.size : person.size
        person.fromLight = first ? to.light : person.light
        person.delay = person.c * 420
        if (!first && step >= 0 && featured[step] === person.trial) arrive(person, to)
      }
      const t = Math.min(1, Math.max(0, (now - began - person.delay) / (850 + person.a * 350)))
      if (t < 1) moving = true
      const spoken = step >= 0 && featured[step] === person.trial
      const left = 1 - (spoken && places[step] === 'top' ? drop(t) : ease(t))
      // Everyone takes a slightly curved way, so a group swings over instead of sliding. Around the middle they spiral in.
      const bend = Math.sin(t * Math.PI) * (spoken && places[step] === 'middle' ? 0.55 : 0.16 * (person.b - 0.3))
      person.x = to.x + person.fromX * left - person.fromY * bend
      person.y = to.y + person.fromY * left + person.fromX * bend
      person.size = to.size + (person.fromSize - to.size) * left
      // The ground changes faster than people walk.
      person.light = to.light + (person.fromLight - to.light) * Math.max(0, 1 - t * 2.5)

      let [x, y] = [person.x, person.y]
      if (pointer.force > 0.01 && scene < end) {
        const [dx, dy] = [x - pointer.x, y - pointer.y]
        const away = Math.hypot(dx, dy) || 1
        const push = Math.max(0, 1 - away / 130) ** 2 * 70 * pointer.force
        x += (dx / away) * push
        y += (dy / away) * push
      }
      if (y < -20 || y > height + 20) return

      const { result, marked } = trials[person.trial]!
      const show: PaperResult | 'plain' =
        allBoxes && t > 0.5 ? result : spoken && t > 0.5 ? (marked > 0 ? (person.index < marked ? 'safety' : 'plain') : result) : 'plain'
      // Where the source counts some people apart, they stand out and the rest step back.
      const r = (person.size / 2) * (spoken && marked > 0 && t > 0.5 ? (show === 'safety' ? 1.5 : 0.62) : 1)
      ctx.globalAlpha = step >= 0 && !spoken ? 0.45 + 0.55 * left : 1
      ctx.fillStyle = ctx.strokeStyle = SHADES[Math.round(person.light * 10)]!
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
    })

    // A ring around a group that took no cannabis, and a broken one around a group that took terpenes with it.
    const settled = Math.min(1, Math.max(0, (now - began - 900) / 400))
    if (step >= 0 || allBoxes) {
      if (settled < 1) moving = true
      trials.forEach(({ substance, result }, trial) => {
        const box = allBoxes ? allBoxes[trial]! : featured[step] === trial ? stepBox! : null
        if (!box || substance === 'cannabis') return
        const one = allBoxes ? box.width / huddles[trial]!.width : unit
        const radius = (huddles[trial]!.width / 2 + RING.gap) * one
        ctx.globalAlpha = settled
        ctx.strokeStyle = SHADES[LIGHT[result] * 10]!
        ctx.lineWidth = RING.stroke * one
        ctx.setLineDash(substance === 'both' ? [(radius * Math.PI) / 9] : [])
        ctx.beginPath()
        ctx.arc(box.left + box.width / 2, box.top - top + box.height / 2, radius, 0, Math.PI * 2)
        ctx.stroke()
      })
      ctx.setLineDash([])
    }
    ctx.globalAlpha = 1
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
