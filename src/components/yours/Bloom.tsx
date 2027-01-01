'use client'

import { type PointerEvent, useEffect, useMemo, useRef, useState } from 'react'
import { percentText } from '@/lib/strainTerpenes'
import { terpeneField } from '../strains/field'
import { fitName } from '../strains/nameSize'
import { fitBloom, ROOT, TILT } from '../strains/petals/fit'
import { useInView, useReducedMotion } from '../three/hooks'
import { buildTerpeneCells, describeTerpenes } from '../three/terpeneMapping'
import { type BloomStage, createBloomStage } from './bloomStage'
import { drawnBloomSrc } from './drawnBloom'
import type { Unit } from './jar'
import { withUnit } from './numbers'
import styles from './Bloom.module.scss'

interface BloomProps {
  name: string
  shares: { id: string; share: number }[]
  nameOf: (id: string) => string
  unit: Unit
  amountOf: (id: string) => number
  /** An amount that a pull over one radius of the gland adds. */
  reach: number
  focus: string | null
  onFocus: (id: string | null) => void
  onPull: (id: string, amount: number) => void
  /** Everything changed at once, so the petals follow each other instead of moving together. */
  ripple: () => boolean
  /** Hands out the stage for taking pictures. Null when the browser cannot draw it. */
  onStage: (stage: BloomStage | null) => void
}

interface Handle {
  id: string
  share: number
  side: -1 | 1
  x: number
  y: number
}

/** Room between the middles of two labels. */
const GAP = 50
const NARROW = 620

/** The jar's bloom with the name behind it. The labels at its edge can be pulled out and pushed in. */
export default function Bloom(props: BloomProps) {
  const { name, shares, nameOf, unit, amountOf, reach, focus, onFocus, onPull, ripple, onStage } = props
  const box = useRef<HTMLDivElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const stage = useRef<BloomStage | null>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [plain, setPlain] = useState(false)
  const [pull, setPull] = useState<{ id: string; x: number; y: number } | null>(null)
  const held = useRef<{
    id: string | null
    far: number
    amount: number
    reach: number
    x: number
    y: number
    time: number
  } | null>(null)
  const visible = useInView(box)
  const still = useReducedMotion()

  const key = JSON.stringify(shares)
  const cells = useMemo(
    () => buildTerpeneCells((JSON.parse(key) as BloomProps['shares']).map(({ id, share }) => ({ id, weight: share }))),
    [key],
  )

  // ---- Where the bloom stands in its box
  const { width, height } = size
  const narrow = width < NARROW
  const side = narrow ? Math.min(width * 0.78, height * 0.74) : Math.min(width * 0.74, height * 0.84)
  const middle = { x: width * (narrow ? 0.5 : 0.52), y: height * (narrow ? 0.68 : 0.59) }

  const handles = useMemo((): Handle[] => {
    if (cells.length === 0 || width === 0) return []
    const { unit, drop, grow } = fitBloom(cells)
    const radius = side * unit * grow
    const centre = middle.y + side * drop * grow
    const all = shares.map(({ id, share }, index): Handle => {
      const own = cells.filter((cell) => cell.id === id)
      const start = cells.findIndex((cell) => cell.id === id)
      // The band of this terpene on the gland, and its edge as seen from the front.
      const up = 1 - ((start + own.length / 2) / cells.length) * 2
      const edge = Math.sqrt(1 - up * up) * (ROOT + own[0]!.length) * radius
      const sideways = index % 2 ? 1 : -1
      // Room for the words between the edge of the bloom and the edge of the stage.
      const words = narrow ? 62 : nameOf(id).length * 8.2 + 74
      const x = Math.min(width - words, Math.max(words, middle.x + sideways * edge))
      return { id, share, side: sideways, x, y: centre - up * Math.cos(TILT) * (ROOT + own[0]!.length) * radius }
    })
    const shown = all.slice(0, narrow ? 4 : 6)
    for (const way of [-1, 1]) {
      const list = shown.filter((handle) => handle.side === way)
      for (let step = 0; step < 30; step++) {
        list.forEach((handle, i) => {
          const next = list[i + 1]
          const short = next ? GAP - (next.y - handle.y) : 0
          if (!next || short <= 0) return
          handle.y -= short / 2
          next.y += short / 2
        })
        for (const handle of list) handle.y = Math.min(height - 34, Math.max(narrow ? 130 : 110, handle.y))
      }
    }
    return shown
  }, [cells, shares, width, height, side, narrow, middle.x, middle.y, nameOf])

  // ---- The stage
  useEffect(() => {
    // A canvas of its own, because a canvas never gets a second context after its first one is given back.
    const canvas = document.createElement('canvas')
    const made = createBloomStage(canvas)
    if (made) host.current!.prepend(canvas)
    stage.current = made
    // eslint-disable-next-line react-hooks/set-state-in-effect -- only known once the browser was asked
    setPlain(made === null)
    onStage(made)
    return () => {
      made?.dispose()
      canvas.remove()
      stage.current = null
    }
  }, [onStage])

  useEffect(() => {
    const element = box.current!
    const measure = () => setSize({ width: element.clientWidth, height: element.clientHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (width > 0) stage.current?.resize(width, height, side, middle.x, middle.y)
  }, [width, height, side, middle.x, middle.y])
  useEffect(() => stage.current?.grow(cells, ripple()), [cells, ripple])
  useEffect(() => stage.current?.focus(focus), [focus])
  useEffect(() => stage.current?.setStill(still), [still])
  useEffect(() => stage.current?.setVisible(visible), [visible])

  // ---- Hands
  const spot = (event: PointerEvent) => {
    const { left, top } = box.current!.getBoundingClientRect()
    return { x: event.clientX - left, y: event.clientY - top }
  }
  const farOf = ({ x, y }: { x: number; y: number }) => Math.hypot(x - middle.x, y - middle.y)

  const take = (event: PointerEvent, id: string | null) => {
    const at = spot(event)
    event.currentTarget.setPointerCapture(event.pointerId)
    held.current = { id, far: farOf(at), amount: id ? amountOf(id) : 0, reach, ...at, time: event.timeStamp }
    if (id) {
      event.preventDefault()
      setPull({ id, ...at })
      onFocus(id)
    } else if (stage.current) stage.current.spin.dragging = true
  }
  const move = (event: PointerEvent) => {
    const at = spot(event)
    const now = held.current
    if (!now) {
      if (event.pointerType !== 'mouse') return
      stage.current?.reach(at.x, at.y)
      const over = stage.current?.at(at.x, at.y) ?? null
      host.current!.style.cursor = over ? 'grab' : ''
      if (over !== focus) onFocus(over)
      return
    }
    if (now.id) {
      const radius = side * 0.28
      onPull(now.id, Math.max(0, now.amount + ((farOf(at) - now.far) / radius) * now.reach))
      setPull({ id: now.id, ...at })
      return
    }
    stage.current?.turn(at.x - now.x, at.y - now.y, Math.max(0.008, (event.timeStamp - now.time) / 1000))
    Object.assign(now, at, { time: event.timeStamp })
  }
  const release = () => {
    if (held.current?.id) onFocus(null)
    held.current = null
    setPull(null)
    if (stage.current) {
      stage.current.spin.dragging = false
      stage.current.wake()
    }
  }

  const title = name || 'Your jar'
  const { lines, one, two } = fitName(title)
  return (
    <div
      ref={box}
      className={styles.box}
      style={{ '--one': one, '--two': two, '--lines': lines.length } as React.CSSProperties}
    >
      <h1 className={styles.title}>
        {lines.map((line, index) => (
          <span key={index}>{line} </span>
        ))}
      </h1>
      <div
        ref={host}
        className={styles.bloom}
        role="img"
        aria-label={
          shares.length > 0
            ? describeTerpenes(shares.map(({ id, share }) => ({ id, weight: share })))
            : 'A bud without petals'
        }
        onPointerDown={(event) => {
          if (event.button > 0 || plain) return
          const { x, y } = spot(event)
          take(event, event.pointerType === 'mouse' ? (stage.current?.at(x, y) ?? null) : null)
        }}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={release}
        onPointerLeave={() => {
          stage.current?.reach(null, 0)
          if (!held.current) onFocus(null)
        }}
      >
        {plain && shares.length > 0 && (
          // eslint-disable-next-line @next/next/no-img-element -- drawn in the browser
          <img
            src={drawnBloomSrc(shares)}
            alt=""
            draggable={false}
            style={{ width: side, height: side, left: middle.x - side / 2, top: middle.y - side / 2 }}
          />
        )}
      </div>
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element -- drawn for browsers without scripts */}
        <img
          className={styles.drawn}
          src={`/strains/yours/drawn?${shares.map(({ id, share }) => `${id}=${share.toFixed(3)}`).join('&')}`}
          alt=""
        />
      </noscript>
      {/* The sliders do the same for keyboards and screen readers. */}
      <div aria-hidden="true">
        {handles.map(({ id, share, side: way, x, y }) => {
          const own = pull?.id === id
          // While it is held it shows its name, which needs room on that side.
          const words = nameOf(id).length * 8.2 + 96
          const at = own
            ? { x: way < 0 ? Math.max(words, pull.x) : Math.min(width - words, pull.x), y: pull.y }
            : { x, y }
          return (
            <div
              key={id}
              className={styles.handle}
              data-side={way < 0 ? 'left' : 'right'}
              data-held={own ? '' : undefined}
              data-dim={focus && focus !== id ? '' : undefined}
              style={
                {
                  '--field': terpeneField(id).background,
                  color: terpeneField(id).color,
                  transform: `translate(${at.x}px, ${at.y}px)`,
                } as React.CSSProperties
              }
              onPointerDown={(event) => event.button === 0 && take(event, id)}
              onPointerMove={(event) => held.current && move(event)}
              onPointerUp={release}
              onPointerCancel={release}
              onPointerEnter={(event) => event.pointerType === 'mouse' && !held.current && onFocus(id)}
              onPointerLeave={() => !held.current && onFocus(null)}
            >
              <span>
                <i>{nameOf(id)} </i>
                <b>{own ? withUnit(amountOf(id), unit) : percentText(share)}</b>
              </span>
            </div>
          )
        })}
      </div>
      {shares.length > 0 && width > 0 && !plain && (
        <p className={styles.hint} aria-hidden="true">
          Pull a label out for more, push it in for less
        </p>
      )}
    </div>
  )
}
