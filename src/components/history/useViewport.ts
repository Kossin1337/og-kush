import { animate } from 'framer-motion'
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'
import type { Box } from '@/lib/spread'
import { fit, flight, flightTime, zoomAt, type Size, type View } from './camera'
import { useSize } from './useSize'
import { useStill } from './useStill'

interface Options<Scene> {
  /** The part of the drawing that is worth showing, at zoom 1. */
  content: Box
  maxK: number
  /** Size assumed on the server and until the element has been measured. */
  assumed: Size
  /** What the drawing shows. When it changes, the camera flies to its `home`. */
  scene?: Scene
  /** The scene only moves on: a reader who has taken the drawing into their own hands keeps their view. */
  follow?: boolean
  home: (size: Size, scene: Scene) => View
  /** The part of the element nothing lies over. The drawing keeps to it. Default: all of it. */
  open?: (size: Size) => Box
  /** How much empty room may show beside the drawing, in px. */
  slack?: number
  /** How small the drawing may get, as a part of the scale at which all of it fits. */
  least?: number
}

const DRAG_START = 5
const PAN_STEP = 80
const SLACK = 60

/** Pan and zoom by mouse, touch, trackpad and keyboard, for a drawing inside a fixed box. */
export function useViewport<Scene = undefined>({ content, maxK, assumed, scene, follow = false, home, open = whole, slack = SLACK, least = 0.96 }: Options<Scene>) {
  const box = useRef<HTMLDivElement>(null)
  const measured = useSize(box)
  const size = measured ?? assumed
  const [moved, setMoved] = useState<View | null>(null)
  /** Touch: one finger scrolls the page until the reader has started using the drawing. */
  const [engaged, setEngaged] = useState(false)
  const [framed, setFramed] = useState(scene)
  /** The scene the camera has come to rest on. */
  const [arrived, setArrived] = useState<Scene | null | undefined>(scene)
  const view = moved ?? home(size, framed as Scene)
  // Hold the picture where it is until the flight to the new scene begins.
  if (framed !== scene) {
    setFramed(scene)
    setMoved(view)
    setArrived(null)
  }
  const live = useRef(view)
  const running = useRef<{ stop: () => void } | null>(null)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const dragged = useRef(false)
  const byHand = useRef(false)
  const reduceMotion = useStill()

  useEffect(() => {
    live.current = view
  })
  useEffect(() => () => running.current?.stop(), [])

  const free = open(size)
  const minK = Math.min(free.width / content.width, free.height / content.height) * least

  /** Keeps the drawing from being lost outside the box. */
  const hold = useCallback(
    (next: View): View => {
      const k = Math.min(maxK, Math.max(minK, next.k))
      const at = k === next.k ? next : zoomAt(next, k / next.k, size.width / 2, size.height / 2)
      const axis = (offset: number, start: number, room: number, origin: number, length: number) => {
        const edge = offset + origin * k - start
        const kept = length <= room ? Math.min(room - length, Math.max(SLACK - slack, edge)) : Math.min(slack, Math.max(room - length - slack, edge))
        return kept + start - origin * k
      }
      return {
        k,
        x: axis(at.x, free.x, free.width, content.x, content.width * k),
        y: axis(at.y, free.y, free.height, content.y, content.height * k),
      }
    },
    [content.height, content.width, content.x, content.y, maxK, minK, free.height, free.width, free.x, free.y, size.height, size.width, slack],
  )

  const set = useCallback(
    (next: View) => {
      byHand.current = true
      running.current?.stop()
      live.current = hold(next)
      setMoved(live.current)
    },
    [hold],
  )

  const flyTo = useCallback(
    (next: View, onEnd?: () => void) => {
      running.current?.stop()
      const to = hold(next)
      if (reduceMotion) {
        setMoved(to)
        return onEnd?.()
      }
      const { length, at } = flight(live.current, to, size)
      running.current = animate(0, 1, {
        duration: flightTime(length) * 0.8,
        ease: [0.45, 0, 0.2, 1],
        onUpdate: (t) => {
          live.current = at(t)
          setMoved(live.current)
        },
        onComplete: onEnd,
        // Also when the reader takes the map over on the way.
        onStop: onEnd,
      })
    },
    [hold, reduceMotion, size],
  )

  const flownTo = useRef(scene)
  useEffect(() => {
    if (flownTo.current === scene) return
    flownTo.current = scene
    const land = () => setArrived(flownTo.current === scene ? scene : null)
    if (follow && byHand.current) return land()
    byHand.current = false
    flyTo(home(size, scene as Scene), land)
  })

  /** Flies to a part of the drawing that the reader asked for, and tells where the flight ends. */
  const show = useCallback(
    (next: View) => {
      setEngaged(true)
      byHand.current = true
      flyTo(next)
      return hold(next)
    },
    [flyTo, hold],
  )

  const zoomBy = useCallback(
    (factor: number) => {
      setEngaged(true)
      byHand.current = true
      flyTo(zoomAt(live.current, factor, size.width / 2, size.height / 2))
    },
    [flyTo, size],
  )

  // Ctrl or Cmd + wheel, which is also what a trackpad pinch sends. A plain wheel keeps scrolling the page.
  useEffect(() => {
    const element = box.current
    if (!element) return
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      const { left, top } = element.getBoundingClientRect()
      set(zoomAt(live.current, Math.exp(-event.deltaY * 0.01), event.clientX - left, event.clientY - top))
    }
    element.addEventListener('wheel', onWheel, { passive: false })
    return () => element.removeEventListener('wheel', onWheel)
  }, [set])

  // Touching anywhere else gives one-finger scrolling back.
  useEffect(() => {
    if (!engaged) return
    const release = (event: globalThis.PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setEngaged(false)
    }
    window.addEventListener('pointerdown', release)
    return () => window.removeEventListener('pointerdown', release)
  }, [engaged])

  const release = (event: PointerEvent) => {
    pointers.current.delete(event.pointerId)
  }

  const showAll = () => {
    byHand.current = true
    flyTo(fit(content, free, minK))
  }

  const handlers = {
    onPointerDown: (event: PointerEvent) => {
      if (event.button !== 0) return
      if (pointers.current.size === 0) dragged.current = false
      pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    },
    onPointerMove: (event: PointerEvent) => {
      const before = pointers.current.get(event.pointerId)
      if (!before) return
      const now = { x: event.clientX, y: event.clientY }
      const other = [...pointers.current].find(([id]) => id !== event.pointerId)?.[1]
      if (!dragged.current && !other && Math.hypot(now.x - before.x, now.y - before.y) < DRAG_START) return
      dragged.current = true
      // Captured only once it is a drag, so a plain click still reaches the pin under it.
      box.current?.setPointerCapture(event.pointerId)
      pointers.current.set(event.pointerId, now)
      if (!other) return set({ ...live.current, x: live.current.x + now.x - before.x, y: live.current.y + now.y - before.y })
      setEngaged(true)
      const { left, top } = event.currentTarget.getBoundingClientRect()
      const gap = (p: { x: number; y: number }) => Math.max(20, Math.hypot(p.x - other.x, p.y - other.y))
      const next = zoomAt(live.current, gap(now) / gap(before), (now.x + other.x) / 2 - left, (now.y + other.y) / 2 - top)
      set({ ...next, x: next.x + (now.x - before.x) / 2, y: next.y + (now.y - before.y) / 2 })
    },
    onPointerUp: release,
    onPointerCancel: release,
    onClickCapture: (event: MouseEvent) => {
      if (dragged.current && event.detail > 0) {
        event.preventDefault()
        event.stopPropagation()
      } else setEngaged(true)
      dragged.current = false
    },
    onDragStart: (event: { preventDefault: () => void }) => event.preventDefault(),
    onKeyDown: (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const pans: Record<string, [number, number]> = {
        ArrowLeft: [PAN_STEP, 0],
        ArrowRight: [-PAN_STEP, 0],
        ArrowUp: [0, PAN_STEP],
        ArrowDown: [0, -PAN_STEP],
      }
      const pan = pans[event.key]
      if (pan) set({ ...live.current, x: live.current.x + pan[0], y: live.current.y + pan[1] })
      else if (event.key === '+' || event.key === '=') zoomBy(1.5)
      else if (event.key === '-') zoomBy(1 / 1.5)
      else if (event.key === '0') showAll()
      else return
      event.preventDefault()
    },
  }

  return {
    box,
    size,
    ready: measured !== null,
    view,
    arrived: arrived === scene,
    minK,
    flyTo,
    show,
    zoomBy,
    showAll,
    touchAction: engaged ? 'none' : 'pan-y',
    handlers,
  }
}

function whole({ width, height }: Size): Box {
  return { x: 0, y: 0, width, height }
}
