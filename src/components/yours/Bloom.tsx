'use client'

import { type PointerEvent, useEffect, useMemo, useRef, useState } from 'react'
import { percentText } from '@/lib/strainTerpenes'
import { fitName } from '../strains/nameSize'
import { useInView, useReducedMotion } from '../three/hooks'
import { describeTerpenes } from '../three/terpeneMapping'
import { type BloomStage, createBloomStage } from './bloomStage'
import { drawnBloomSrc } from './drawnBloom'
import { GLASS, GLASS_BODY, GLASS_MIDDLE, GLASS_ROOM, glassBehind, glassInFront, glassSrc } from './glass'
import type { Unit } from './jar'
import { labelsAt } from './labelsAt'
import { withUnit } from './numbers'
import { jarCells, type Part, partField, UNLISTED, UNLISTED_NAME } from './profile'
import { STACK_LINE, stackHeight, stackName } from './stackName'
import styles from './Bloom.module.scss'

interface BloomProps {
  name: string
  /** Largest first, and last the part of the total that is not listed. */
  shares: Part[]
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

const NARROW = 620
const [BEHIND, IN_FRONT] = [glassSrc(glassBehind()), glassSrc(glassInFront())]

/** The jar's bloom in its glass, with the name behind it. The labels at its edge can be pulled out and pushed in. */
export default function Bloom(props: BloomProps) {
  const { name, shares, nameOf, unit, amountOf, reach, focus, onFocus, onPull, ripple, onStage } = props
  const box = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const stage = useRef<BloomStage | null>(null)
  const [size, setSize] = useState({ width: 0, height: 0, gutter: 0 })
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
  const cells = useMemo(() => jarCells(JSON.parse(key) as Part[]), [key])

  // ---- Where the jar stands in its box, and the bloom in the jar
  const { width, height, gutter } = size
  const narrow = width < NARROW
  const shape = GLASS.height / GLASS.width
  const title = name || 'Your jar'
  const fitted = fitName(title)
  // The lid is not clear, so the name never reaches it. On wide screens it stands next to the jar, on as many lines as
  // make it largest. Where that is too small, and on phones, it stands above, and a long one takes a little of the jar.
  const next = (share: number) => Math.min(width * 0.64, (height * share) / shape)
  const beside = stackName(title, {
    width: width * 0.63 - next(0.76) * 0.44 - gutter,
    // It ends above the first label of the bloom.
    height: height * 0.94 - next(0.76) * shape * 0.67 - 99,
    lines: 4,
    size: 240,
  })
  const above = (() => {
    const full = { width: width - 2 * gutter, height: Infinity }
    const single = stackName(title, { ...full, lines: 1, size: narrow ? 52 : 72 })
    return single.size >= 40 ? single : stackName(title, { ...full, lines: 2, size: narrow ? 42 : 60 })
  })()
  const over = narrow || beside.size < 44
  const set = over ? above : beside
  const head = over ? (narrow ? 76 : 99) + stackHeight(set.lines.length, set.size) + (narrow ? 6 : 14) : 0
  const foot = narrow ? 14 : height * 0.06
  const room = Math.min(height - head - foot, narrow ? height - 146 : height * 0.76)
  const wide = Math.min(width * (narrow ? 0.7 : 0.64), room / shape)
  const tall = wide * shape
  const jar = { left: width * (narrow ? 0.5 : 0.63) - wide / 2, top: height - tall - foot }
  const side = wide * GLASS_ROOM
  const middle = { x: jar.left + wide * GLASS_MIDDLE.x, y: jar.top + tall * GLASS_MIDDLE.y }

  const handles = useMemo(
    () =>
      width === 0
        ? []
        : labelsAt(shares, cells, {
            side,
            middle: { x: middle.x, y: middle.y },
            left: 0,
            right: width,
            top: narrow ? 130 : 110,
            bottom: height - 34,
            gap: 50,
            most: narrow ? 4 : 6,
            width: (id) => (narrow ? 62 : nameOf(id).length * 8.2 + 74),
          }),
    [cells, shares, width, height, side, narrow, middle.x, middle.y, nameOf],
  )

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
    const measure = () =>
      setSize({
        width: element.clientWidth,
        height: element.clientHeight,
        gutter: heading.current!.offsetLeft,
      })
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

  const placed = {
    left: jar.left,
    top: jar.top,
    width: wide,
    height: tall,
    visibility: width > 0 ? undefined : 'hidden',
  } as const
  return (
    <div
      ref={box}
      className={styles.box}
      style={{ '--one': fitted.one, '--two': fitted.two, '--lines': fitted.lines.length } as React.CSSProperties}
    >
      {/* Until the room is measured, rules in the style sheet set the name. */}
      <h1
        ref={heading}
        className={styles.title}
        data-set={width > 0 ? '' : undefined}
        style={width > 0 ? { fontSize: set.size, lineHeight: STACK_LINE } : undefined}
      >
        {(width > 0 ? set : fitted).lines.map((line, index) => (
          <span key={index}>{line} </span>
        ))}
      </h1>
      <div className={styles.glass} style={placed} aria-hidden="true">
        <i
          style={{
            left: `${GLASS_BODY.left * 100}%`,
            top: `${GLASS_BODY.top * 100}%`,
            width: `${GLASS_BODY.width * 100}%`,
            height: `${GLASS_BODY.height * 100}%`,
            borderRadius: wide * GLASS_BODY.round,
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element -- a drawing in the code */}
        <img src={BEHIND} alt="" />
      </div>
      <div
        ref={host}
        className={styles.bloom}
        role="img"
        aria-label={
          shares.length > 0
            ? describeTerpenes(
                shares.map(({ id, share }) => ({ id: id === UNLISTED ? 'not listed' : id, weight: share })),
              )
            : 'A glass jar with a pale bud'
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
      <div className={styles.glass} style={placed} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- a drawing in the code */}
        <img src={IN_FRONT} alt="" />
      </div>
      <noscript>
        {/* eslint-disable @next/next/no-img-element -- drawn for browsers without scripts */}
        <div className={styles.drawn}>
          <img src={BEHIND} alt="" />
          <img
            src={`/strains/yours/drawn?${shares.map(({ id, share }) => (id === UNLISTED ? 'total=1' : `${id}=${share.toFixed(3)}`)).join('&')}`}
            alt=""
          />
          <img src={IN_FRONT} alt="" />
        </div>
        {/* eslint-enable @next/next/no-img-element */}
      </noscript>
      {/* The sliders do the same for keyboards and screen readers. */}
      <div aria-hidden="true">
        {handles.map(({ id, share, side: way, x, y }) => {
          const own = pull?.id === id
          const bare = id === UNLISTED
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
              data-bare={bare ? '' : undefined}
              data-dim={focus && focus !== id ? '' : undefined}
              style={
                {
                  '--field': partField(id).background,
                  color: partField(id).color,
                  transform: `translate(${at.x}px, ${at.y}px)`,
                } as React.CSSProperties
              }
              onPointerDown={(event) => event.button === 0 && !bare && take(event, id)}
              onPointerMove={(event) => held.current && move(event)}
              onPointerUp={release}
              onPointerCancel={release}
              onPointerEnter={(event) => event.pointerType === 'mouse' && !bare && !held.current && onFocus(id)}
              onPointerLeave={() => !held.current && onFocus(null)}
            >
              <span>
                <i>{bare ? UNLISTED_NAME : nameOf(id)} </i>
                <b>{own ? withUnit(amountOf(id), unit) : percentText(share)}</b>
              </span>
            </div>
          )
        })}
      </div>
      {shares.length > 0 && width > 0 && !plain && (
        <p className={styles.hint} aria-hidden="true">
          Drag a label: outwards adds more of that terpene, inwards takes some away
        </p>
      )}
    </div>
  )
}
