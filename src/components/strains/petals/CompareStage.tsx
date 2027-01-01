'use client'

import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import type { CompareColumn, ComparePair } from '@/app/compare/model'
import { percentText } from '@/lib/strainTerpenes'
import { subscribeWebgl, useReducedMotion, webglAvailable, webglRefused } from '../../three/hooks'
import { hashString } from '../../three/random'
import { createSpin, dragSpin, stepSpin } from '../../three/spin'
import { buildTerpeneCells, describeTerpenes, type TerpeneCell } from '../../three/terpeneMapping'
import { fitBloom } from './fit'
import { type Joint, joinBlooms } from './joint'
import type { Box, Pose } from './pose'
import styles from './CompareStage.module.scss'


const SPIN = 0.25
/** Seconds they coast after a flick, and how briefly once they were told to stop. */
const COAST = 0.9
const BRAKE = 0.2
const MAX_TILT = 0.55
/** Leftover terpenes with a line of their own on each side. The smaller ones share one. */
const ROWS = 4
const OTHERS = 'others'
/** Part of the way by which the last petal follows the first. */
const STAGGER = 0.45

/** Pixels the drawing reaches up past the blooms, so that no petal is cut off in flight. Same as in the styles. */
const HEADROOM = 112

const listed = new Intl.ListFormat('en-GB')

interface RestRow {
  id: string
  name: string
  count: number
  text: string
}

/** What is left over on one side, largest first. Small ones, and those that read the same when rounded, share a line. */
function restRows(joint: Joint, pair: ComparePair, side: 0 | 1): { rows: RestRow[]; folded: string[] } {
  const partOf = (id: string) => pair.parts.find((part) => part.id === id)!
  const textOf = (id: string) => {
    const { reported } = partOf(id)
    return [percentText(reported[side]), percentText(reported[1 - side]!)] as const
  }
  const all = [...joint.rest[side]].sort((a, b) => b[1] - a[1])
  const clear = all.filter(([id]) => textOf(id)[0] !== textOf(id)[1]).slice(0, ROWS)
  const folded = all.filter((entry) => !clear.includes(entry))
  const rows: RestRow[] = clear.map(([id, count]) => ({
    id,
    name: partOf(id).name,
    count,
    text: textOf(id).join(' against '),
  }))
  if (folded.length > 0) {
    rows.push({
      id: OTHERS,
      name: 'Hardly more:',
      count: folded.reduce((sum, [, count]) => sum + count, 0),
      text: listed.format(folded.map(([id]) => partOf(id).name.toLowerCase())),
    })
  }
  return { rows, folded: folded.map(([id]) => id) }
}

const ease = (t: number) => t * t * (3 - 2 * t)

/** Once: a moment apart, then together. */
const ONCE = { wait: 1.5, merge: 2.2 }
/** To and fro: how long they stay apart, come together, stay so and part again, in seconds. */
const SWAY = { apart: 1.6, merge: 5.5, joined: 3.2 }
const SWAY_TIME = SWAY.apart + SWAY.merge + SWAY.joined + SWAY.merge

/** Where a swaying pair is after some seconds: 0 apart, 1 together. */
function swayAt(seconds: number): number {
  const t = (seconds % SWAY_TIME) - SWAY.apart
  if (t < 0) return 0
  return t < SWAY.merge ? ease(t / SWAY.merge) : 1 - ease(Math.max(0, t - SWAY.merge - SWAY.joined) / SWAY.merge)
}

const nearest = (together: number) => (together < 50 ? 0 : 100)

/**
 * The slider that puts two blooms into one. It shows by itself what it does: once, or to and fro until the visitor
 * touches it, a bloom or a field.
 */
function Together({
  sway,
  ready,
  paused,
  reduceMotion,
  onMove,
}: {
  sway: boolean
  /** The petals are drawn. */
  ready: boolean
  paused: boolean
  reduceMotion: boolean
  onMove: (together: number) => void
}) {
  const field = useRef<HTMLInputElement>(null)
  const seconds = useRef(0)
  const [auto, setAuto] = useState(0)
  const [chosen, setChosen] = useState<number | null>(null)
  // Without motion the opening pair stands still where there is most to see.
  const together = chosen ?? (ready && reduceMotion && sway ? 100 : sway && paused ? nearest(auto) : auto)

  useEffect(() => onMove(together), [together, onMove])

  const plays = ready && chosen === null && !reduceMotion && !(sway && paused)
  useEffect(() => {
    if (!plays) return
    let [frame, last, now] = [0, 0, 0]
    const step = (time: number) => {
      // A tab in the background gets no frames. It goes on where it was.
      seconds.current += last ? Math.min(0.25, (time - last) / 1000) : 0
      last = time
      const t = seconds.current
      now = Math.round(100 * (sway ? swayAt(t) : ease(Math.min(1, Math.max(0, t - ONCE.wait) / ONCE.merge))))
      setAuto(now)
      if (sway || t < ONCE.wait + ONCE.merge) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    const stage = sway ? field.current?.closest('[data-count]') : null
    const stop = (event: Event) => {
      const at = event.target as Element
      if (at.closest('[data-pause]')) return
      // A finger that only scrolls past is not a touch of the blooms. Its tap arrives as a click.
      if (event instanceof PointerEvent && event.type === 'pointerdown' && event.pointerType !== 'mouse' && at !== field.current) return
      // The slider may stand anywhere. Otherwise the petals finish their way, so none hang in the air.
      setChosen(at === field.current ? now : nearest(now))
    }
    const touches = ['pointerdown', 'click', 'focusin']
    touches.forEach((type) => stage?.addEventListener(type, stop))
    return () => {
      cancelAnimationFrame(frame)
      // After a pause it goes on from the end the petals went to.
      if (sway) seconds.current = nearest(now) === 0 ? 0 : SWAY.apart + SWAY.merge
      touches.forEach((type) => stage?.removeEventListener(type, stop))
    }
  }, [plays, sway])

  return (
    <label>
      <span>Put them together. The bare part is where they differ.</span>
      <input
        ref={field}
        type="range"
        min={0}
        max={100}
        value={together}
        aria-valuetext={together < 5 ? 'apart' : together > 95 ? 'together' : `${together}% of the way`}
        style={{ '--together': together / 100 } as CSSProperties}
        onChange={(event) => setChosen(Number(event.target.value))}
      />
    </label>
  )
}

/**
 * The compared blooms on one canvas. Two that can be scored also come with a slider that puts them into one: petals they
 * share form the bloom in the middle, and the rest lines up on the side of the strain that has more.
 */
export default function CompareStage({
  columns,
  slots,
  pair,
  sway = false,
  lights,
  picker,
  more,
}: {
  columns: CompareColumn[]
  slots: number
  /** Only for two strains with a score. */
  pair?: ComparePair
  /** They come together and part again until the visitor touches them. */
  sway?: boolean
  /** One colour of light per seat. */
  lights: string[]
  picker: (slot: number) => ReactNode
  /** A field for one more strain, in the same row as the slider. */
  more?: ReactNode
}) {
  const root = useRef<HTMLDivElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const canDraw = useSyncExternalStore(subscribeWebgl, webglAvailable, () => true)
  const [drawn, setDrawn] = useState(false)
  const [paused, setPaused] = useState(false)
  const live = useRef({ aim: 0, still: true, jump: true, wake: () => {} })

  const key = JSON.stringify(columns.map(({ id, weights }) => ({ id, weights })))
  const blooms = useMemo(
    () =>
      (JSON.parse(key) as Pick<CompareColumn, 'id' | 'weights'>[]).map(({ id, weights }) => ({
        id,
        yaw: ((hashString(id) % 360) * Math.PI) / 180,
        smells: weights?.smells ?? [],
        cells: weights ? buildTerpeneCells(weights.weights, weights.ranked) : [],
      })),
    [key],
  )
  const partsKey = JSON.stringify(pair?.parts ?? [])
  const joint = useMemo(() => {
    const parts = JSON.parse(partsKey) as ComparePair['parts']
    return parts.length > 0 && blooms.length === 2 ? joinBlooms(parts, [blooms[0]!.cells, blooms[1]!.cells]) : null
  }, [partsKey, blooms])
  const rests = useMemo(
    () => (pair && joint ? ([restRows(joint, pair, 0), restRows(joint, pair, 1)] as const) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- partsKey stands for the pair, which is new on every render
    [joint, partsKey],
  )
  const longest = Math.max(1, ...(rests?.flatMap(({ rows }) => rows.map(({ count }) => count)) ?? []))

  useEffect(() => {
    live.current.still = paused || reduceMotion
    live.current.jump = reduceMotion
    live.current.wake()
  }, [paused, reduceMotion])
  const moveTo = useCallback((together: number) => {
    live.current.aim = together / 100
    live.current.wake()
  }, [])

  useEffect(() => {
    const page = root.current
    const holder = layer.current
    const petals = blooms.flatMap(({ cells }) => cells)
    if (!canDraw || !page || !holder || petals.length === 0) return
    let gone = false
    let stop = () => {}

    void (async () => {
      const [{ createPetalStage }, pose] = await Promise.all([import('./stage'), import('./pose')])
      const { createSmells } = blooms.some(({ smells }) => smells.length > 0) ? await import('../../three/smells/cage') : {}
      if (gone) return
      const insides = blooms.map(({ smells, yaw }) => (smells.length > 0 && createSmells ? createSmells(smells, yaw) : null))
      const { barPose, between, bloomPose, bloomTurn, createPose, flights, smooth } = pose
      const canvas = document.createElement('canvas')
      holder.append(canvas)
      let stage: ReturnType<typeof createPetalStage>
      try {
        stage = createPetalStage(canvas, petals, blooms.length, insides)
      } catch {
        // No WebGL: the pictures stay, and so do the words.
        canvas.remove()
        webglRefused()
        return
      }
      stop = () => {
        stage.dispose()
        canvas.remove()
      }
      await stage.ready
      if (gone) return

      const ways = flights(petals.length)
      const [from, to, now] = [createPose(), createPose(), createPose()]
      const spin = createSpin(0)
      const fits = blooms.map(({ cells }) => fitBloom(cells))
      const jointFit = joint && fitBloom(joint.cells)
      // Terpenes that share the last line lie in it one after the other.
      const foldedStart = ([0, 1] as const).map((side) => {
        const starts = new Map<string, number>()
        let next = 0
        for (const id of rests?.[side].folded ?? []) {
          starts.set(id, next)
          next += joint!.rest[side].get(id)!
        }
        return starts
      })
      const foldedCount = ([0, 1] as const).map((side) =>
        [...foldedStart[side]!.keys()].reduce((sum, id) => sum + joint!.rest[side].get(id)!, 0),
      )
      let seats: Box[] = []
      let middle: Box = { x: 0, y: 0, width: 0, height: 0 }
      let bars = new Map<string, Box>()
      let size = { width: 0, height: 0 }
      let [frame, last, shift] = [0, 0, live.current.aim]
      let visible = true

      const measure = () => {
        const origin = page.getBoundingClientRect()
        const boxOf = (element: Element): Box => {
          const { left, top, width, height } = element.getBoundingClientRect()
          return { x: left - origin.left, y: origin.top - top - HEADROOM, width, height }
        }
        seats = [...page.querySelectorAll('[data-seat]')].map(boxOf)
        const [a, b] = [seats[0], seats[1]]
        // On a phone there is room for the joint bloom to be larger than either of the two.
        const more = origin.width < 768 ? 1.2 : 1.06
        if (a && b) {
          const [width, height] = [a.width * more, a.height * more]
          middle = {
            x: (a.x + b.x + b.width - width) / 2,
            y: a.y + (height - a.height) / 2,
            width,
            height,
          }
        }
        bars = new Map(
          [...page.querySelectorAll<HTMLElement>('[data-rest]')].map((element) => [element.dataset.rest!, boxOf(element)]),
        )
        size = { width: origin.width, height: origin.height + HEADROOM }
        stage.resize(size.width, size.height)
        wake()
      }

      const viewOf = (box: Box, fit: { unit: number; drop: number }, yaw: number) => {
        const side = Math.min(box.width, box.height)
        return {
          x: box.x + box.width / 2,
          y: box.y - box.height / 2 - fit.drop * side,
          unit: side * fit.unit,
          yaw: spin.yaw + yaw,
          pitch: spin.pitch,
        }
      }

      const draw = (time: number) => {
        frame = 0
        if (!visible) {
          last = 0
          return
        }
        const dt = last ? Math.min(0.05, (time - last) / 1000) : 0.016
        last = time
        const { aim, still, jump } = live.current
        let moving = stepSpin(spin, dt, {
          autoSpin: still ? 0 : SPIN,
          inertia: still ? BRAKE : COAST,
          maxTilt: MAX_TILT,
        })
        if (shift !== aim) {
          shift += (aim - shift) * (jump ? 1 : 1 - Math.exp(-dt * 7))
          if (Math.abs(aim - shift) < 0.001) shift = aim
          moving = true
        }
        page.style.setProperty('--shift', shift.toFixed(3))

        const center = joint && jointFit ? viewOf(middle, jointFit, 0) : null
        let index = 0
        blooms.forEach(({ cells, yaw }, side) => {
          const seat = seats[side]
          const fit = fits[side]
          if (!seat || !fit) return
          const view = viewOf(seat, fit, yaw)
          cells.forEach((cell, own) => {
            const petal = index++
            bloomPose(cell, view, from, 1, insides[side] !== null)
            const way = joint?.ways[side as 0 | 1]?.[own]
            if (!way || !center || shift === 0) {
              stage.place(petal, from)
              return
            }
            const flight = ways[petal]!
            const t = smooth(shift * (1 + STAGGER) - flight.lift * STAGGER)
            let target: Pose = to
            if (way.kind === 'joint') bloomPose(joint.cells[way.slot] as TerpeneCell, center, to)
            else if (way.kind === 'rest') {
              const count = joint.rest[side as 0 | 1].get(way.id)!
              const line = bars.get(`${side}:${way.id}`)
              const box = line ?? bars.get(`${side}:${OTHERS}`)
              const room = line ? count : foldedCount[side]!
              const place = line ? way.order : foldedStart[side]!.get(way.id)! + way.order
              if (box) barPose(place, room, box, to, 2)
            } else {
              to.position.copy(from.position)
              to.turn.copy(from.turn)
              to.scale.setScalar(0.001)
            }
            if (t <= 0) target = from
            else if (t < 1) target = between(from, to, t, flight, Math.min(120, size.width * 0.1, middle.height * 0.24), now)
            stage.place(petal, target, way.kind === 'joint' ? 1 + 0.18 * t : 1)
          })
          const t = smooth(shift)
          const at = center
            ? {
                x: view.x + (center.x - view.x) * t,
                y: view.y + (center.y - view.y) * t,
              }
            : view
          stage.core(side, at.x, at.y, center ? view.unit + (center.unit - view.unit) * t : view.unit, bloomTurn(view))
        })
        stage.render(0, 0)
        if (moving) wake()
        else last = 0
      }

      function wake() {
        if (frame === 0 && !gone) frame = requestAnimationFrame(draw)
      }

      const resized = new ResizeObserver(measure)
      resized.observe(page)
      const seen = new IntersectionObserver((entries) => {
        visible = entries.at(-1)?.isIntersecting ?? true
        wake()
      })
      seen.observe(page)
      live.current.wake = wake

      let pointer = { x: 0, y: 0, time: 0 }
      const down = (event: PointerEvent) => {
        if (event.button !== 0 || !(event.target instanceof Element) || !event.target.closest('[data-seat]')) return
        pointer = { x: event.clientX, y: event.clientY, time: event.timeStamp }
        spin.dragging = true
        wake()
      }
      const move = (event: PointerEvent) => {
        if (!spin.dragging) return
        const [dx, dy] = [event.clientX - pointer.x, event.clientY - pointer.y]
        dragSpin(
          spin,
          dx * 0.008,
          event.pointerType === 'mouse' ? dy * 0.005 : 0,
          (event.timeStamp - pointer.time) / 1000,
          MAX_TILT,
        )
        pointer = { x: event.clientX, y: event.clientY, time: event.timeStamp }
        wake()
      }
      const up = () => {
        spin.dragging = false
        wake()
      }
      page.addEventListener('pointerdown', down)
      window.addEventListener('pointermove', move)
      window.addEventListener('pointerup', up)
      window.addEventListener('pointercancel', up)
      measure()
      setDrawn(true)

      stop = () => {
        cancelAnimationFrame(frame)
        resized.disconnect()
        seen.disconnect()
        page.removeEventListener('pointerdown', down)
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerup', up)
        window.removeEventListener('pointercancel', up)
        live.current.wake = () => {}
        stage.dispose()
        canvas.remove()
      }
    })()

    return () => {
      gone = true
      stop()
      setDrawn(false)
    }
  }, [canDraw, blooms, joint, rests])

  const score = pair?.result.score ?? null
  const pause = drawn && !reduceMotion && (
    <button
      type="button"
      className={styles.pause}
      data-pause
      aria-label={paused ? 'Turn the blooms' : 'Stop the blooms'}
      onClick={() => setPaused(!paused)}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d={paused ? 'M4 2.5v11l9.5-5.5z' : 'M3.5 2.500h3v11h-3zM9.500 2.500h3v11h-3z'} />
      </svg>
    </button>
  )
  const rest = (side: 0 | 1) =>
    rests &&
    rests[side].rows.length > 0 && (
      <div className={styles.rest} data-side={side}>
        <h2>More in {columns[side]?.name}</h2>
        <ul>
          {rests[side].rows.map(({ id, name, count, text }) => (
            <li key={id}>
              <strong>{name}</strong> <span>{text}</span>
              {canDraw && (
                <i data-rest={`${side}:${id}`} style={{ width: `${(count / longest) * 100}%` }} aria-hidden="true" />
              )}
            </li>
          ))}
        </ul>
      </div>
    )

  return (
    <div
      ref={root}
      className={styles.root}
      data-count={slots}
      data-drawn={drawn ? '' : undefined}
      style={{ '--columns': slots } as CSSProperties}
    >
      {lights.map((light, seat) => (
        <i key={seat} className={styles.light} style={{ '--light': light, '--seat': seat } as CSSProperties} aria-hidden="true" />
      ))}
      <div className={styles.seats}>
        {Array.from({ length: slots }, (_, slot) => {
          const column = columns[slot]
          return (
            <div key={slot} className={styles.slot}>
              {column?.weights ? (
                <div
                  data-seat
                  className={styles.seat}
                  role="img"
                  aria-label={`${column.name}. ${describeTerpenes(column.weights.weights, column.weights.ranked, column.weights.smells)}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
                  <img key={column.id} src={`/blooms/${column.id}.webp`} alt="" draggable={false} />
                </div>
              ) : (
                <div className={styles.blank}>
                  <p>{column ? 'No sourced terpene data yet' : 'Its bloom appears here'}</p>
                </div>
              )}
              {picker(slot)}
            </div>
          )
        })}
      </div>

      {score !== null && (
        <div className={styles.join}>
          {canDraw && (
            <Together
              key={key}
              sway={sway}
              ready={drawn}
              paused={paused}
              reduceMotion={reduceMotion}
              onMove={moveTo}
            />
          )}
          {pause}
          {more}
        </div>
      )}
      {rest(0)}
      {rest(1)}
      {score === null && pause}
      {score === null && more}
      <div ref={layer} className={styles.layer} aria-hidden="true" />
    </div>
  )
}
