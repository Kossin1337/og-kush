'use client'

import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import ResultMark from '@/components/research/ResultMark'
import type { PaperResult } from '@/lib/paperResult'
import styles from './StrainResearch.module.scss'

const GOLDEN = Math.PI * (3 - Math.sqrt(5))
/** Whoever the verdict is about stands out this much from the dots around them. */
const MARKED = 2.2
/** With this many people the disc is full. Fewer leave room around them, more make smaller seeds. */
const FULL = 48
/** Seconds until the last one has arrived. */
const GROW = 1.3

/** The signs of ResultMark as paths, 1 wide around 0, 0. */
function signs(result: PaperResult): { fill: Path2D; ring?: [path: Path2D, width: number] } {
  const circle = (radius: number) => {
    const path = new Path2D()
    path.arc(0, 0, radius, 0, Math.PI * 2)
    return path
  }
  if (result === 'safety') return { fill: new Path2D('M0-.47.48.39H-.48z') }
  if (result === 'null') return { fill: new Path2D(), ring: [circle(0.33), 0.17] }
  if (result === 'mixed') return { fill: new Path2D('M0-.41a.41.41 0 0 1 0 .82z'), ring: [circle(0.355), 0.12] }
  if (result === 'measured') return { fill: new Path2D('M-.35-.35h.7v.7h-.7z') }
  return { fill: circle(0.415) }
}

const ease = (t: number) => 1 - (1 - t) ** 3

/**
 * One study as a flower head: every seed is a person and has the shape of the verdict. All discs are equally large, so a
 * small trial shows few big seeds that can be counted, and "no effect" takes as much room as an effect. Where a verdict is
 * about a part of them only, such as those who reacted, the others are pale dots. Until it is drawn,
 * and without scripts, one large mark stands there.
 */
export default function SeedDisc({
  count,
  of,
  marked,
  result,
  faint,
}: {
  /** Null when nobody says how many. */
  count: number | null
  of: 'people' | 'studies'
  /** How many of them the verdict is about. Null for all. */
  marked: number | null
  result: PaperResult
  faint: boolean
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const reduceMotion = useReducedMotion()
  const [drawn, setDrawn] = useState(false)

  useEffect(() => {
    const element = canvas.current
    const pen = element?.getContext('2d')
    if (!element || !pen || count === null) return
    const { fill, ring } = signs(result)
    const dot = signs('effect').fill
    /** Exactly as many as there are, anywhere among the others. A regular step would line up with the spiral. */
    const chance = (index: number) => (Math.sin(index * 127.1 + 311.7) * 43758.5453) % 1
    const chosen = marked === null ? null : new Set(Array.from({ length: count }, (_, i) => i).sort((i, j) => chance(i) - chance(j)).slice(0, marked))
    const isMarked = (index: number) => chosen === null || chosen.has(index)
    const ink = getComputedStyle(element).color
    const step = 0.9 / Math.sqrt(Math.max(count, FULL))
    let frame = 0
    let start = 0
    let grown = reduceMotion ? 1 : 0

    const paint = () => {
      const size = element.clientWidth
      const dots = Math.min(2, window.devicePixelRatio)
      const wide = Math.round(size * dots)
      if (wide === 0) return
      if (element.width !== wide) element.width = element.height = wide
      pen.setTransform(1, 0, 0, 1, 0, 0)
      pen.clearRect(0, 0, wide, wide)
      pen.fillStyle = pen.strokeStyle = ink
      pen.globalAlpha = faint ? 0.5 : 1
      const unit = wide / 2
      // A study is a sheet with the sign on it, and there are only ever a few of them.
      const seed = step * (of === 'studies' ? 1.9 : 1.55)
      const arrived = grown * (count + count * 0.15 + 1)
      const draw = (index: number, plain: boolean) => {
        const own = Math.min(1, Math.max(0, (arrived - index) / (count * 0.15 + 1)))
        if (own === 0) return
        const radius = step * (of === 'studies' ? 1.7 : 1) * Math.sqrt(index + (count < 4 ? 0.1 : 0.5))
        const scale = seed * unit * own * (marked === null || plain ? 1 : MARKED)
        pen.setTransform(scale, 0, 0, scale, unit + Math.cos(index * GOLDEN) * radius * unit, unit + Math.sin(index * GOLDEN) * radius * unit)
        if (of === 'studies') {
          pen.lineWidth = 0.06
          pen.strokeRect(-0.42, -0.52, 0.84, 1.04)
          pen.scale(0.55, 0.55)
        }
        pen.fill(plain ? dot : fill)
        if (ring && !plain) {
          pen.lineWidth = ring[1]
          pen.stroke(ring[0])
        }
      }
      if (marked !== null) {
        pen.globalAlpha = 0.4
        for (let index = 0; index < count; index++) if (!isMarked(index)) draw(index, true)
        pen.globalAlpha = faint ? 0.5 : 1
      }
      for (let index = 0; index < count; index++) if (isMarked(index)) draw(index, false)
    }
    const tick = (time: number) => {
      start ||= time
      const t = Math.min(1, (time - start) / (GROW * 1000))
      grown = ease(t)
      paint()
      frame = t < 1 ? requestAnimationFrame(tick) : 0
    }
    const sizes = new ResizeObserver(() => frame === 0 && grown > 0 && paint())
    sizes.observe(element)
    const views = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        views.disconnect()
        setDrawn(true)
        if (reduceMotion) paint()
        else frame = requestAnimationFrame(tick)
      },
      { threshold: 0.35 },
    )
    views.observe(element)
    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      views.disconnect()
    }
  }, [count, of, marked, result, faint, reduceMotion])

  return (
    <span className={styles.seeds} data-drawn={drawn ? '' : undefined} aria-hidden="true">
      <ResultMark result={result} faint={faint} size={64} />
      {count !== null && <canvas ref={canvas} />}
    </span>
  )
}
