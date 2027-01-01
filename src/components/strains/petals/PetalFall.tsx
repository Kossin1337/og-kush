'use client'

import { createContext, type ReactNode, use, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { TerpeneWeights } from '@/lib/strainTerpenes'
import { webglAvailable } from '../../three/hooks'
import { hashString } from '../../three/random'
import { createSpin, dragSpin, startSpin, type SpinState, stepSpin } from '../../three/spin'
import { buildTerpeneCells, type TerpeneCell } from '../../three/terpeneMapping'
import { fitBloom, READING_LIFT, READING_SCALE, ROOMY } from './fit'
import type { Box, Pose } from './pose'
import styles from './PetalFall.module.scss'

/** What the drawing is doing right now, for labels that follow it. */
export interface PetalFrame {
  /** The tip of a petal: x and y in pixels from the top left of the bloom's box, z towards the visitor. */
  tip: (cell: number) => { x: number; y: number; z: number }
  unit: number
}

export interface Petals {
  /** "still" is for visitors who want less motion, "picture" for browsers without WebGL. */
  mode: 'waiting' | 'still' | 'picture' | 'live'
  cells: readonly TerpeneCell[]
  /** The live drawing has taken over from the picture. */
  drawn: boolean
  spin: SpinState
  wake: () => void
  watch: (listener: (frame: PetalFrame) => void) => () => void
  /** Terpene to bring forward, or null. */
  focus: (id: string | null) => void
  /** Stops turning. */
  hold: (reason: 'paused' | 'reading', on: boolean) => void
}

const Context = createContext<Petals | null>(null)
export const usePetals = (): Petals => {
  const petals = use(Context)
  if (!petals) throw new Error('usePetals needs a PetalFall around it')
  return petals
}

const QUERY = '(prefers-reduced-motion: reduce)'
const subscribeMotion = (notify: () => void) => {
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', notify)
  return () => media.removeEventListener('change', notify)
}

const SPIN = 0.25
/** Seconds it coasts after a flick, and how briefly once it was told to stop. */
const COAST = 0.9
const BRAKE = 0.2
const MAX_TILT = 0.55
/** A change of page flies the picture to its place first. The drawing takes over when it has landed. */
const AFTER_ARRIVAL = 900
/** Part of the window drawn above and below it, so quick scrolling never uncovers an edge. */
const MARGIN = 0.18
/**
 * Once the first bar has come this far up the window, all bars call their petals, one after the other, and they let them go
 * again when it is below the second line. A fall runs by the clock from there to its end, whichever way: petals never rest
 * in the air over words, and no bar that can be seen waits for more scrolling.
 */
const CALL = 0.84
const LET_GO = 0.95
/** Seconds of one fall, and how far the bar above has to be before the next one starts. */
const FALL = 1.5
const NEXT = 0.14
/** Part of the fall by which the last petal of a bar follows the first. */
const STAGGER = 0.5

interface Target {
  element: HTMLElement
  box: Box
  /** Petals that belong here, in the order in which they land. */
  members: number[]
  /** Whether its petals belong in the bar now. */
  called: boolean
  progress: number
}

function createLoop(yaw: number) {
  const loop = {
    spin: createSpin(yaw),
    focus: null as string | null,
    held: new Set<string>(),
    watchers: new Set<(frame: PetalFrame) => void>(),
    wake: () => {},
  }
  const controls: Pick<Petals, 'spin' | 'wake' | 'watch' | 'focus' | 'hold'> = {
    spin: loop.spin,
    wake: () => loop.wake(),
    watch: (listener) => {
      loop.watchers.add(listener)
      loop.wake()
      return () => {
        loop.watchers.delete(listener)
      }
    },
    focus: (terpene) => {
      loop.focus = terpene
      loop.wake()
    },
    hold: (reason, on) => {
      if (on) loop.held.add(reason)
      else loop.held.delete(reason)
      loop.wake()
    },
  }
  return {
    controls,
    focus: () => loop.focus,
    held: loop.held,
    watchers: loop.watchers,
    /** Moves the bloom on by `dt` seconds. True while it is still turning. */
    turn: (dt: number) =>
      stepSpin(loop.spin, dt, {
        autoSpin: loop.held.size > 0 ? 0 : SPIN,
        inertia: loop.held.size > 0 ? BRAKE : COAST,
        maxTilt: MAX_TILT,
      }),
    push: (speed: number) => startSpin(loop.spin, speed),
    angle: () => ({ yaw: loop.spin.yaw, pitch: loop.spin.pitch }),
    attach: (wake: () => void) => {
      loop.wake = wake
    },
  }
}

/**
 * Holds a strain's bloom and the chart of what the lab measured. When a bar comes into view, its petals leave the bloom and
 * land in it, so the chart is made of the same petals. Mark the place of the bloom with
 * `data-petals-from` and each bar with `data-petals-to="terpene-id"`. Both are ordinary elements: without motion or
 * WebGL the bars are simply there.
 */
export default function PetalFall({
  id,
  data: { weights, ranked, smells },
  children,
}: {
  id: string
  data: TerpeneWeights
  children: ReactNode
}) {
  const root = useRef<HTMLDivElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const less = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(QUERY).matches,
    () => null,
  )
  const [failed, setFailed] = useState(false)
  const [drawn, setDrawn] = useState(false)
  const mode = less === null ? 'waiting' : failed || !webglAvailable() ? 'picture' : less ? 'still' : 'live'

  const key = JSON.stringify(weights)
  const smellKey = JSON.stringify(smells ?? [])
  const cells = useMemo(() => buildTerpeneCells(JSON.parse(key) as TerpeneWeights['weights'], ranked), [key, ranked])
  const startYaw = ((hashString(id) % 360) * Math.PI) / 180

  // What the drawing loop reads. It changes many times a second, so it is not part of what React renders.
  const [loop] = useState(() => createLoop(startYaw))
  const petals = useMemo<Petals>(() => ({ mode, cells, drawn, ...loop.controls }), [mode, cells, drawn, loop])

  useEffect(() => {
    const page = root.current
    const holder = layer.current
    if (mode !== 'live' || !page || !holder || cells.length === 0) return
    let gone = false
    let stop = () => {}

    void (async () => {
      const [{ createPetalStage }, pose, { Vector3 }] = await Promise.all([
        import('./stage'),
        import('./pose'),
        import('three'),
        new Promise((resolve) => setTimeout(resolve, AFTER_ARRIVAL)),
      ])
      const words = JSON.parse(smellKey) as string[]
      const inside = words.length > 0 ? (await import('../../three/smells/cage')).createSmells(words, startYaw) : null
      if (gone) return inside?.dispose()
      const { barPose, between, bloomPose, bloomTurn, createPose, flights, smooth, tipOf, wreathPose } = pose
      const canvas = document.createElement('canvas')
      holder.append(canvas)
      let stage: ReturnType<typeof createPetalStage>
      try {
        stage = createPetalStage(canvas, cells, 1, [inside])
      } catch {
        canvas.remove()
        setFailed(true)
        return
      }
      stop = () => {
        stage.dispose()
        canvas.remove()
      }
      await stage.ready
      if (gone) return

      const { unit, drop, grow } = fitBloom(cells)
      const fit = { unit: unit * grow, drop: drop * grow }
      const ways = flights(cells.length)
      const from = createPose()
      const to = createPose()
      const now = createPose()
      const tip = new Vector3()
      const shown = new Map<string, number>()
      const view = { x: 0, y: 0, unit: 1, yaw: startYaw, pitch: 0 }
      let bloom: Box = { x: 0, y: 0, width: 0, height: 0 }
      let targets: Target[] = []
      let size = { width: 0, height: 0, page: 0 }
      let frame = 0
      let last = 0
      let lastTop = NaN
      let fresh = true
      let scale = 1

      const measure = () => {
        const origin = page.getBoundingClientRect()
        const boxOf = (element: Element): Box => {
          const { left, top, width, height } = element.getBoundingClientRect()
          return { x: left - origin.left, y: origin.top - top, width, height }
        }
        const place = page.querySelector('[data-petals-from]')
        if (place) bloom = boxOf(place)
        const before = new Map(targets.map((target) => [target.element, target]))
        targets = [...page.querySelectorAll<HTMLElement>('[data-petals-to]')].map((element) => ({
          element,
          box: boxOf(element),
          members: cells.flatMap(({ id: terpene }, index) => (terpene === element.dataset.petalsTo ? [index] : [])),
          called: before.get(element)?.called ?? false,
          progress: before.get(element)?.progress ?? 0,
        }))
        const height = Math.min(origin.height, Math.ceil(window.innerHeight * (1 + 2 * MARGIN)))
        size = { width: origin.width, height, page: origin.height }
        canvas.style.height = `${height}px`
        stage.resize(size.width, height)
        fresh = true
        wake()
      }

      const draw = (time: number) => {
        frame = 0
        const passed = last ? (time - last) / 1000 : 0.016
        const dt = Math.min(0.05, passed)
        last = time
        const top = -page.getBoundingClientRect().top
        const room = window.innerHeight
        const near = top < size.page && top + room > 0
        if (!near) {
          // Who jumped past the chart, as a link to a later section does, finds it filled on the way back.
          if (top >= size.page) {
            for (const target of targets) {
              target.called = true
              target.progress = 1
              target.element.parentElement?.style.setProperty('--fill', '1')
            }
            fresh = true
          }
          last = 0
          return
        }
        let moving = false
        const ease = 1 - Math.exp(-dt * 9)
        const towards = (value: number, aim: number) => {
          const next = value + (aim - value) * ease
          if (Math.abs(aim - next) < 0.0015) return aim
          moving = true
          return next
        }

        const seen = top < -bloom.y + bloom.height
        const { held, watchers } = loop
        const focus = loop.focus()
        if (loop.turn(dt) && seen) moving = true

        // Labels need room beside the bloom, so it draws in a little while they are open. On phones they go below.
        scale = towards(scale, held.has('reading') && bloom.width >= ROOMY ? READING_SCALE : 1)
        const side = Math.min(bloom.width, bloom.height)
        view.unit = side * fit.unit * scale
        view.x = bloom.x + bloom.width / 2
        view.y =
          bloom.y - bloom.height / 2 - fit.drop * side * scale + side * READING_LIFT * ((1 - scale) / (1 - READING_SCALE))
        Object.assign(view, loop.angle())

        for (const { id: terpene } of cells) {
          if (!shown.has(terpene)) shown.set(terpene, 1)
        }
        for (const [terpene, value] of shown) shown.set(terpene, towards(value, !focus || focus === terpene ? 1 : 0))

        const first = targets[0] ? -targets[0].box.y - top : Infinity
        for (const [place, target] of targets.entries()) {
          const y = -target.box.y - top
          if (first < CALL * room) target.called = true
          else if (first > LET_GO * room) target.called = false
          const above = targets[place - 1]
          const waits = target.called && target.progress === 0 && above && above.progress < NEXT
          const step = waits ? 0 : Math.min(0.1, passed) / FALL
          const passedBy = y + target.box.height < 0
          const next = passedBy ? 1 : target.called ? Math.min(1, target.progress + step) : Math.max(0, target.progress - step)
          if (next !== (target.called ? 1 : 0)) moving = true
          const changed = next !== target.progress || fresh
          target.progress = next
          const { members, box } = target
          members.forEach((index, order) => {
            const cell = cells[index]!
            const t = smooth(next * (1 + STAGGER) - (order / members.length) * STAGGER)
            const there =
              cell.shape === 'ring' ? wreathPose(order, members.length, box, to) : barPose(order, members.length, box, to)
            let result: Pose = there
            const bright = shown.get(cell.id) ?? 1
            if (t < 1) {
              bloomPose(cell, view, from, 0.35 + 0.65 * bright, inside !== null)
              result = t > 0 ? between(from, there, t, ways[index]!, Math.min(160, size.width * 0.12), now) : from
            }
            stage.place(index, result, 1, t < 1 ? (1 - bright) * 0.62 : 0)
          })
          if (changed) {
            // The bar behind the petals reaches as far as they have landed.
            const landed = Math.min(1, Math.max(0, (next * (1 + STAGGER) - 1) / STAGGER))
            target.element.parentElement?.style.setProperty('--fill', landed.toFixed(3))
          }
        }
        // Terpenes without a bar of their own stay in the bloom.
        const landed = new Set(targets.flatMap(({ members }) => members))
        cells.forEach((cell, index) => {
          if (!landed.has(index)) stage.place(index, bloomPose(cell, view, from, 0.35 + 0.65 * (shown.get(cell.id) ?? 1), inside !== null))
        })
        stage.core(0, view.x, view.y, view.unit, bloomTurn(view))

        const offset = Math.min(size.page - size.height, Math.max(0, Math.round(top - room * MARGIN)))
        canvas.style.transform = `translateY(${offset}px)`
        stage.render(0, offset)
        fresh = false

        if (seen && watchers.size > 0) {
          const middle = { x: size.width / 2, y: -(offset + size.height / 2) }
          const distance = stage.distance()
          const info: PetalFrame = {
            unit: view.unit,
            tip: (index) => {
              const { x, y, z } = tipOf(cells[index]!, view, tip)
              const zoom = distance / (distance - z)
              return {
                x: middle.x + (x - middle.x) * zoom - bloom.x,
                y: bloom.y - (middle.y + (y - middle.y) * zoom),
                z,
              }
            },
          }
          for (const watcher of watchers) watcher(info)
        }
        if (moving || top !== lastTop) {
          lastTop = top
          wake()
        } else {
          last = 0
        }
      }

      function wake() {
        if (frame === 0 && !gone) frame = requestAnimationFrame(draw)
      }

      const resized = new ResizeObserver(measure)
      resized.observe(page)
      for (const element of page.querySelectorAll('[data-petals-from]')) resized.observe(element)
      window.addEventListener('scroll', wake, { passive: true })
      window.addEventListener('resize', measure)
      loop.attach(wake)
      measure()
      page.dataset.live = ''
      setDrawn(true)

      stop = () => {
        cancelAnimationFrame(frame)
        resized.disconnect()
        window.removeEventListener('scroll', wake)
        window.removeEventListener('resize', measure)
        loop.attach(() => {})
        delete page.dataset.live
        stage.dispose()
        canvas.remove()
      }
      // A light push on arrival shows that the bloom can be turned.
      loop.push(2)
    })()

    return () => {
      gone = true
      stop()
      setDrawn(false)
    }
  }, [mode, cells, startYaw, loop, smellKey])

  return (
    <div ref={root} className={styles.root}>
      <Context value={petals}>{children}</Context>
      <div ref={layer} className={styles.layer} aria-hidden="true" />
    </div>
  )
}

/** Turns the bloom with a finger or a mouse. Vertical swipes on touch screens still scroll the page. */
export function dragHandlers({ spin, wake }: Petals, onDrag: () => void) {
  let last = { x: 0, y: 0, time: 0 }
  return {
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      if (event.button !== 0) return
      event.currentTarget.setPointerCapture(event.pointerId)
      last = { x: event.clientX, y: event.clientY, time: event.timeStamp }
      spin.dragging = true
      wake()
    },
    onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
      if (!spin.dragging) return
      const [dx, dy] = [event.clientX - last.x, event.clientY - last.y]
      dragSpin(
        spin,
        dx * 0.008,
        event.pointerType === 'mouse' ? dy * 0.005 : 0,
        (event.timeStamp - last.time) / 1000,
        MAX_TILT,
      )
      last = { x: event.clientX, y: event.clientY, time: event.timeStamp }
      if (Math.abs(dx) > 2) onDrag()
      wake()
    },
    onPointerUp: () => {
      spin.dragging = false
      wake()
    },
    onPointerCancel: () => {
      spin.dragging = false
      wake()
    },
  }
}
