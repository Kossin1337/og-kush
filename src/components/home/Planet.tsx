'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { bloomSrc } from '@/components/history/Bloom'
import { useStill } from '@/components/history/useStill'
import type { View } from './globe'
import type { PlanetData } from './planetData'
import styles from './Planet.module.scss'

interface Stop {
  lon: number
  /** The latitude that faces the reader. Lower than the place itself, so the place stands on the horizon. */
  lat: number
  /** 0 is the horizon that fills the width, 1 the whole planet. */
  whole: number
}

/** What the planet shows in each chapter. Longitudes run on past 180, so it turns the short way. */
const STOPS: Stop[] = [
  { lon: 84, lat: -22, whole: 0 },
  { lon: 234, lat: -14, whole: 0 },
  { lon: 322, lat: -8, whole: 0 },
  { lon: 262, lat: -14, whole: 0 },
  { lon: 246, lat: -16, whole: 0 },
  { lon: 296, lat: 22, whole: 1 },
]
const GROW_SECONDS = 1.1
const CROSS_SECONDS = 1.9

const mix = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (t: number) => t * t * (3 - 2 * t)
/** Rests on each chapter and turns in between. */
const dwell = (at: number) => {
  const base = Math.floor(at)
  return base + smooth(Math.min(1, Math.max(0, (at - base - 0.2) / 0.6)))
}
/** The same fraction for the same index every time, so the strains of a chapter come up one after another. */
const stagger = (index: number) => (index * 0.618034) % 1

function viewAt(position: number, width: number, height: number): View {
  const at = Math.min(STOPS.length - 1, Math.max(0, position))
  const [from, to] = [STOPS[Math.floor(at)]!, STOPS[Math.ceil(at)]!]
  const t = at % 1
  const whole = mix(from.whole, to.whole, t)
  // The same test as the `wide` mixin.
  const wide = width >= 768 && width >= height
  const near = { radius: Math.max(width * 0.62, height * 0.45), x: width * 0.5, top: height * (wide ? 0.44 : 0.56) }
  const far = wide
    ? { radius: Math.min(height * 0.36, width * 0.27), x: width * 0.69, top: height * 0.17 }
    : { radius: Math.min(width * 0.4, height * 0.24), x: width * 0.5, top: height * 0.55 }
  const radius = mix(near.radius, far.radius, whole)
  return {
    radius,
    x: mix(near.x, far.x, whole),
    y: mix(near.top, far.top, whole) + radius,
    lon: mix(from.lon, to.lon, t),
    lat: mix(from.lat, to.lat, t),
  }
}

/** `profiles`: how many of the names have a page with a terpene profile. The count of names goes up as the planet turns, and every strain with a known home grows where it comes from. */
export default function Planet({ data, profiles }: { data: PlanetData; profiles: number }) {
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const count = useRef<HTMLSpanElement>(null)
  const still = useStill()
  const [chapter, setChapter] = useState(0)
  const [begun, setBegun] = useState(false)
  const { chapters, planted, crossings } = data
  const last = chapters.length - 1

  useEffect(() => {
    const root = section.current
    const surface = canvas.current
    const ctx = surface?.getContext('2d')
    if (!root || !surface || !ctx) return
    let stopped = false
    let frame = 0
    let draw: ((ctx: CanvasRenderingContext2D, view: View, grown: Float32Array, crossed: Float32Array) => void) | null = null
    const grown = new Float32Array(planted.length)
    const crossed = new Float32Array(crossings.length)
    let position = -1
    let shown = 0
    let time = 0
    let visible = false

    /** Chapter as a number that runs on, read from the page itself. Below 0 is the title. */
    const read = () => {
      if (still) return last
      const { top, height } = root.getBoundingClientRect()
      const room = window.innerHeight
      const along = -top / Math.max(1, height - room)
      // The first chapter waits until the title has left.
      return along * (last + 1.65) - 1.3
    }

    const tick = (now: number) => {
      frame = 0
      if (stopped || !draw) return
      const passed = Math.min(0.05, (now - time) / 1000)
      time = now
      const target = read()
      position = still ? target : position + (target - position) * Math.min(1, passed * 9)
      let busy = Math.abs(target - position) > 0.0005

      const width = surface.clientWidth
      const height = surface.clientHeight
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      if (surface.width !== Math.round(width * ratio) || surface.height !== Math.round(height * ratio)) {
        surface.width = Math.round(width * ratio)
        surface.height = Math.round(height * ratio)
      }

      const toward = (value: number, on: boolean, seconds: number) => {
        if (still) return on ? 1 : 0
        const next = Math.min(1, Math.max(0, value + (on ? passed : -passed * 2) / seconds))
        if (next !== value) busy = true
        return next
      }
      planted.forEach((one, index) => {
        grown[index] = toward(grown[index]!, position > (one.chapter === 0 ? -0.8 : one.chapter - 0.55) + stagger(index) * 0.5, GROW_SECONDS)
      })
      crossings.forEach(([a, b], index) => {
        const born = Math.max(planted[a]!.chapter, planted[b]!.chapter)
        crossed[index] = toward(crossed[index]!, position > born - 0.6 + stagger(index) * 0.5, CROSS_SECONDS)
      })

      const now0 = Math.round(Math.min(last, Math.max(0, position)))
      setChapter(now0)
      setBegun(position > -0.45)
      const goal = position > -0.45 ? chapters[now0]!.total : 0
      shown = still ? goal : shown + (goal - shown) * Math.min(1, passed * 5)
      if (Math.abs(goal - shown) < 0.4) shown = goal
      else busy = true
      if (count.current) count.current.textContent = String(Math.round(shown))

      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      ctx.clearRect(0, 0, width, height)
      draw(ctx, viewAt(dwell(Math.max(0, position)), width, height), grown, crossed)
      if (busy && visible) ask()
    }
    const ask = () => {
      frame ||= requestAnimationFrame(tick)
    }

    // The map data and the pictures are only fetched when the reader comes near.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        near.disconnect()
        import('./globe').then(({ createGlobe }) => {
          if (stopped) return
          const sprites = planted.map(({ id, bloom }) => {
            if (!bloom) return null
            const image = new Image()
            image.onload = ask
            image.src = bloomSrc(id, 256)
            return image
          })
          draw = createGlobe(data, sprites)
          time = performance.now()
          ask()
        })
      },
      { rootMargin: '120% 0px' },
    )
    near.observe(root)
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false
      time = performance.now()
      if (visible) ask()
    })
    seen.observe(root)
    window.addEventListener('scroll', ask, { passive: true })
    window.addEventListener('resize', ask)
    return () => {
      stopped = true
      cancelAnimationFrame(frame)
      near.disconnect()
      seen.disconnect()
      window.removeEventListener('scroll', ask)
      window.removeEventListener('resize', ask)
    }
  }, [chapters, crossings, data, last, planted, still])

  return (
    <section ref={section} className={styles.planet} aria-labelledby="planet-title" data-still={still || undefined}>
      <h2 id="planet-title">How weed crossed the world</h2>
      <div className={styles.stage} data-begun={begun || still || undefined}>
        <p className={styles.count} aria-hidden="true">
          <span ref={count}>{chapters[last]!.total}</span>
        </p>
        <canvas ref={canvas} aria-hidden="true" />
        <ol className={styles.chapters}>
          {chapters.map(({ title, total, added, names }, index) => (
            <li key={title} data-on={index === chapter || undefined}>
              <h3>{title}</h3>
              <p>
                {index === 0
                  ? `${names.slice(0, 3).join(', ')} and ${added - 3} more. On the globe each one stands where it comes from, if we know the place.`
                  : index === last
                    ? `${names.slice(0, 3).join(', ')} and ${added - 3} more. All ${total} names have a history here, and ${profiles} of them also have a terpene profile.`
                    : `${added} new names, among them ${names.slice(0, 3).join(', ')} and ${names[3]}.`}
              </p>
            </li>
          ))}
        </ol>
        <Link className={styles.more} href="/history">
          Follow the whole journey
        </Link>
      </div>
    </section>
  )
}
