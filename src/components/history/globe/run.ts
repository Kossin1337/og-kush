import { bloomSrc } from '../Bloom'
import { LIGHTS, SCENES } from '../story'
import type { Cross, GlobeData } from './data'
import { clamp, dwell, isWide, meetOf, mixView, type Rect, smooth, span, viewOf } from './layout'
import { createPainter, type Frame, mixLight, NAMED, type Sprite } from './paint'

/** Turns scrolling and the clock into pictures of the planet. It draws only while something moves and can be seen. */

const LAST = SCENES.length - 1
/** From one scene to the next. Like a flight it runs to its end once begun, so the planet never rests half way. */
const TURN_SECONDS = 1.15
/** The reader has to scroll this far into the next scene before it begins. */
const COMMIT = 0.58
/** How far the planet leans with the finger, in degrees for one scene. */
const LEAN = 9
const GROW_SECONDS = 0.9
const LINK_SECONDS = 1.6
/** One crossing, from the first bloom that sets out to the child with its name. Once begun it runs to its end. */
const CROSS_SECONDS = 4.8
/** Sharpness of the drawing. It goes down a step when the device cannot keep up. */
const RATIOS = [2, 1.5, 1, 0.7]
/** Milliseconds for one picture, from which on the drawing is too slow. */
const SLOW = 30
/** Slower than this at the lowest step: no moving pictures any more, every scene is there at once. */
const TOO_SLOW = 90

export const eraOfScene = (index: number) => {
  const scene = SCENES[index]!
  return scene.kind === 'opening' ? null : scene.era
}
const ERAS = [...new Set(SCENES.flatMap((_, i) => eraOfScene(i) ?? []))]
const eraIndex = SCENES.map((_, i) => ERAS.indexOf(eraOfScene(i) ?? ''))
const firstOf = ERAS.map((era) => SCENES.findIndex((_, i) => eraOfScene(i) === era))
const stagger = (index: number) => (index * 0.618034) % 1

export interface EventPin {
  id: string
  label: string
  lon?: number
  lat?: number
}

interface Options {
  root: HTMLElement
  stage: HTMLElement
  canvas: HTMLCanvasElement
  /** One element for each scene, with its words inside. */
  scenes: HTMLElement[]
  globe: GlobeData
  crosses: Record<string, Cross>
  pins: Record<string, EventPin>
  still: boolean
  pointed: () => string | null
  onScene: (index: number) => void
}

export function runStory({ root, stage, canvas, scenes, globe, crosses, pins, still, pointed, onScene }: Options) {
  const ctx = canvas.getContext('2d', { alpha: false })
  if (!ctx) return { stop: () => {}, ask: () => {} }

  let frame = 0
  let time = performance.now()
  let position = -1
  /** The scene the reader has scrolled to. The planet is on its way there. */
  let scene = -1
  let lean = 0
  let visible = true
  let step = 0
  let pace = 16
  let jump = still
  const grown = new Float32Array(globe.planted.length)
  const linked = new Float32Array(globe.links.length)
  const clocks = new Float32Array(SCENES.length)
  const planting = new Float32Array(SCENES.length)
  let words: Rect[] = []

  const ask = () => {
    if (!visible || frame) return
    frame = requestAnimationFrame(tick)
  }
  const wake = () => {
    if (!frame) time = performance.now()
    ask()
  }
  const load = (src: string): HTMLImageElement => {
    const image = new Image()
    image.onload = wake
    image.decoding = 'async'
    image.src = src
    return image
  }
  // The blooms of the planet are small. Only what opens large is loaded large, and only when its scene comes near.
  const sprites = new Map<string, Sprite>(globe.planted.map(({ id, bloom }) => [id, bloom ? load(bloomSrc(id, 128)) : null]))
  const large = new Map<string, Sprite>()
  const loadScene = (index: number) => {
    const next = SCENES[index]
    if (next?.kind !== 'cross' || large.has(next.child)) return
    large.set(next.child, load(bloomSrc(next.child, 'full')))
    for (const { id, lead } of crosses[next.child]!.parents) sprites.set(id, lead ? load(bloomSrc(id, 256)) : null)
  }
  const style = getComputedStyle(root)
  const painter = createPainter(globe, crosses, sprites, large, { text: style.fontFamily, display: style.getPropertyValue('--font-display') || 'serif' })

  const measure = () => {
    words = scenes.map((item) => {
      const marked = [...item.querySelectorAll<HTMLElement>('[data-measure]')]
      const boxes = (marked.length > 0 ? marked : [item.firstElementChild as HTMLElement]).map((box) => {
        let [x, y] = [0, 0]
        // Added up from the page's own layout, which does not see the words slide in.
        for (let one: HTMLElement | null = box; one && one !== item; one = one.offsetParent as HTMLElement | null) {
          x += one.offsetLeft
          y += one.offsetTop
        }
        return { x, y, right: x + box.offsetWidth, bottom: y + box.offsetHeight }
      })
      const [x, y] = [Math.min(...boxes.map((box) => box.x)), Math.min(...boxes.map((box) => box.y))]
      return { x, y, width: Math.max(...boxes.map(({ right }) => right)) - x, height: Math.max(...boxes.map(({ bottom }) => bottom)) - y }
    })
    wake()
  }

  function tick(now: number) {
    frame = 0
    const width = stage.clientWidth
    const height = stage.clientHeight
    // Without room for a planet the scenes stand under each other, as plain pages.
    if (canvas.offsetParent === null || width === 0 || words.length === 0) return
    const size = { width, height }
    const took = now - time
    const passed = Math.min(0.2, took / 1000)
    time = now

    const along = (-root.getBoundingClientRect().top / Math.max(1, root.offsetHeight - height)) * LAST
    const target = scene < 0 || Math.abs(clamp(0, along, LAST) - scene) > COMMIT ? Math.round(clamp(0, along, LAST)) : scene
    if (target !== scene) {
      scene = target
      onScene(scene)
      for (const near of [scene, scene + 1, scene - 1]) loadScene(near)
    }
    let busy = false
    if (jump || position < 0) position = target
    else if (position !== target) {
      const left = target - position
      position += Math.sign(left) * Math.min(Math.abs(left), (passed / TURN_SECONDS) * Math.max(1, Math.abs(left) * 1.3))
      busy = true
    }
    const leaning = jump ? 0 : clamp(-0.6, along - scene, 0.6) * LEAN
    if (Math.abs(leaning - lean) > 0.02) {
      lean += (leaning - lean) * Math.min(1, passed * 7)
      busy = true
    }
    const current = Math.round(position)

    const toward = (value: number, on: boolean, seconds: number) => {
      if (jump) return Number(on)
      const next = clamp(0, value + (on ? passed : -passed * 2.2) / seconds, 1)
      if (next !== value) busy = true
      return next
    }
    /** The garden stands in full on the title and is planted again from the start, era by era. */
    const here = SCENES[current]!
    const starring = here.kind === 'cross' ? [here.child, ...here.parents] : []
    const growing = (era: number, turn: number) => position < 0.4 || position > firstOf[era]! - 0.35 + turn * 0.3
    globe.planted.forEach(({ id, era }, i) => {
      const own = SCENES.findIndex((one) => one.kind === 'cross' && one.child === id)
      const born = own < 0 || position < 0.4 || position > own + 0.5
      const on = growing(era, stagger(i)) && born && !starring.includes(id)
      grown[i] = starring.includes(id) && grown[i]! > 0.5 ? 0 : toward(grown[i]!, on, GROW_SECONDS)
    })
    // Beside a crossing the other lines would only confuse, and on a phone they would run through the words of the title.
    const lines = here.kind === 'era' || (here.kind === 'opening' && isWide(size))
    globe.links.forEach(({ from, to }, i) => {
      const [a, b] = [globe.planted[from]!, globe.planted[to]!]
      linked[i] = toward(linked[i]!, lines && growing(Math.max(a.era, b.era), stagger(i)) && grown[from]! > 0.9 && grown[to]! > 0.9, LINK_SECONDS)
    })

    const at = dwell(position)
    const [low, high] = [Math.floor(at), Math.ceil(at)]
    const part = at - low
    const views = [low, high].map((i) => viewOf(SCENES[i]!, size, words[i]!)) as [Frame['view'], Frame['view']]
    const mixed = mixView(...views, part)
    const view = { ...mixed, lon: mixed.lon + lean }
    const light = mixLight(LIGHTS[SCENES[low]!.light], LIGHTS[SCENES[high]!.light], part)

    const shownCrosses: Frame['crosses'] = []
    const shownPins: Frame['pins'] = []
    SCENES.forEach((one, i) => {
      const away = Math.abs(position - i)
      const alpha = 1 - smooth(span(away, 0.15, 0.5))
      // The words leave before the planet turns, and the next ones come when it has stopped.
      const clear = 1 - span(away, 0.04, 0.22)
      const item = scenes[i]!
      if (Number(item.style.opacity || -1) !== clear) {
        item.style.opacity = String(clear)
        item.style.setProperty('--slide', String(clamp(-1, i - position, 1)))
      }
      if (one.kind === 'cross') {
        const clock = clocks[i]!
        if (away > 0.75) clocks[i] = 0
        else if (jump) clocks[i] = Number(away < 0.5)
        else if ((clock > 0 && clock < 1) || (clock === 0 && away < 0.2)) {
          clocks[i] = Math.min(1, clock + passed / CROSS_SECONDS)
          busy = true
        }
        scenes[i]!.toggleAttribute('data-named', clocks[i]! >= NAMED)
        if (alpha > 0 && clocks[i]! > 0) {
          const meet = meetOf(one, size, words[i]!)!
          // It goes with the planet when the reader scrolls on.
          const drift = (position - i) * height * -0.5
          shownCrosses.push({ id: one.child, t: clocks[i]!, alpha, meet: { ...meet, y: meet.y + drift } })
        }
      } else if (one.kind === 'era') {
        planting[i] = toward(planting[i]!, away < 0.15, 0.8)
        const t = planting[i]!
        if (t > 0) for (const id of one.events) shownPins.push({ ...pins[id]!, grown: t * alpha, pointed: pointed() === id })
      }
    })

    // A picture that stays is drawn as sharply as the screen can show it, also on a slow device.
    const ratio = Math.min(RATIOS[busy ? step : 0]!, window.devicePixelRatio || 1)
    const [dotsX, dotsY] = [Math.round(width * ratio), Math.round(height * ratio)]
    if (canvas.width !== dotsX || canvas.height !== dotsY) {
      canvas.width = dotsX
      canvas.height = dotsY
    }

    ctx!.setTransform(ratio, 0, 0, ratio, 0, 0)
    painter(ctx!, { size, view, light, grown, linked, crosses: shownCrosses, pins: shownPins, words: words[current] ? [words[current]] : [] })

    // Only pictures that follow each other say something about the speed.
    if (took < 400) pace += (took - pace) * 0.08
    if (!jump && busy && pace > SLOW) {
      if (step < RATIOS.length - 1 && RATIOS[step]! > 0.7) {
        do step += 1
        while (step < RATIOS.length - 1 && RATIOS[step]! >= (window.devicePixelRatio || 1))
        pace = 16
      } else if (pace > TOO_SLOW) jump = true
    }
    if (busy) ask()
  }

  const seen = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false
    if (visible) wake()
  })
  seen.observe(root)
  const resized = new ResizeObserver(measure)
  resized.observe(stage)
  for (const item of scenes) if (item.firstElementChild) resized.observe(item.firstElementChild)
  window.addEventListener('scroll', wake, { passive: true })
  loadScene(1)
  measure()

  return {
    ask: wake,
    stop: () => {
      cancelAnimationFrame(frame)
      frame = -1
      seen.disconnect()
      resized.disconnect()
      window.removeEventListener('scroll', wake)
    },
  }
}
