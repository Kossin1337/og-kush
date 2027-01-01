'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { bloomSrc } from '@/components/history/Bloom'
import { useStill } from '@/components/history/useStill'
import { widthOf } from '@/components/strains/nameSize'
import { type Ball, stepPile, unrest } from './pile'
import styles from './Heap.module.scss'

interface Props {
  strains: { id: string; name: string }[]
}

const STEP = 1 / 120
/** How long a strain that is picked up for the reader stays in the air, in seconds. */
const AIRBORNE = 2.4
/** How long it takes until all of them have come in, in seconds. */
const POUR = 2.2

/** The last thing on the page: every strain poured out on the floor. Point at one for its name, throw it, or open it. */
export default function Heap({ strains }: Props) {
  const floor = useRef<HTMLDivElement>(null)
  const pile = useRef<{ shake: (force: number) => void; lift: (index: number) => void } | null>(null)
  const picked = useRef(-1)
  const tag = useRef<HTMLParagraphElement>(null)
  const still = useStill()
  const router = useRouter()
  const [name, setName] = useState<string | null>(null)

  useEffect(() => {
    const box = floor.current
    if (!box) return
    const items = [...box.querySelectorAll<HTMLElement>('a')]
    let balls: Ball[] = []
    let width = 0
    let height = 0
    let frame = 0
    let last = 0
    let visible = false
    let quiet = 0
    let held: { ball: Ball; x: number; y: number; dx: number; dy: number; moved: number; until?: number } | null = null
    let shown = false
    /** Seconds since the first one came in. They come in order. */
    let poured = 0
    let inside = 0

    const size = () => {
      width = box.clientWidth
      height = box.clientHeight
      // Covers the same part of the floor on every screen, but never too small for a finger.
      return Math.max(20.4, Math.min(58, Math.sqrt((width * height * 0.5) / (items.length * Math.PI))))
    }
    const noiseOf = (index: number) => (index * 0.618034) % 1
    /** Stacked on the floor. */
    const stack = () => {
      const r = size()
      const across = Math.max(1, Math.floor(width / (r * 2.3)))
      balls = items.map((_, index) => {
        const noise = noiseOf(index)
        const x = ((index % across) + 0.5 + (noise - 0.5) * 0.5) * (width / across)
        const y = height - r - Math.floor(index / across) * r * 2
        return { x, y, px: x, py: y, r: r * (0.86 + noise * 0.28), turn: (noise - 0.5) * 2 }
      })
      inside = balls.length
      for (let i = 0; i < 900; i++) stepPile(balls, width, height, null)
      fit()
    }
    /** Ready to be thrown in from both sides, below the words. The later, the higher, so that the pile does not stop them. */
    const wait = () => {
      const r = size()
      balls = items.map((_, index) => {
        const noise = noiseOf(index)
        const own = r * (0.86 + noise * 0.28)
        const entering = index % 2 ? -1 : 1
        const x = entering === 1 ? -own * 1.1 : width + own * 1.1
        const y = own + noiseOf(index * 3 + 1) * (1 - index / items.length) * (height * 0.6 - own)
        // As far as the middle in the time it takes to fall.
        const speed = (0.12 + noiseOf(index * 7 + 2) * 0.95) * width * 0.9 * STEP
        return { x, y, px: x - entering * speed, py: y, r: own, turn: (noise - 0.5) * 2, entering }
      })
      inside = 0
      poured = 0
      fit()
    }
    const fit = () =>
      items.forEach((item, index) => {
        item.style.width = item.style.height = `${balls[index]!.r * 2.16}px`
      })
    const paint = () => {
      items.forEach((item, index) => {
        const { x, y, r, turn } = balls[index]!
        item.style.transform = `translate3d(${x - r * 1.08}px, ${y - r * 1.08}px, 0) rotate(${turn}rad)`
      })
      // The name goes along with a strain in the air, because the title may be out of sight on a phone.
      const label = tag.current
      // A last frame can still arrive while the page is being left.
      if (!label) return
      label.hidden = !held?.until
      if (!held?.until) return
      const { ball } = held
      label.textContent = strains[balls.indexOf(ball)]!.name
      const half = label.offsetWidth / 2 + 8
      label.style.transform = `translate3d(${Math.min(width - half, Math.max(half, ball.x))}px, ${ball.y + ball.r * 1.2}px, 0) translateX(-50%)`
    }

    const tick = (now: number) => {
      frame = 0
      let passed = Math.min(0.04, (now - last) / 1000)
      last = now
      if (inside < balls.length) {
        poured += passed
        inside = Math.min(balls.length, Math.ceil((poured / POUR) * balls.length))
      }
      const active = inside < balls.length ? balls.slice(0, inside) : balls
      while (passed > 0) {
        if (held?.until && now > held.until) {
          held = null
          if (picked.current === -1) setName(null)
        }
        if (held) {
          const { ball } = held
          ball.px = ball.x
          ball.py = ball.y
          ball.x += (held.x - held.dx - ball.x) * 0.25
          ball.y += (Math.max(ball.r, Math.min(height - ball.r, held.y - held.dy)) - ball.y) * 0.25
        }
        stepPile(active, width, height, held?.ball ?? null)
        passed -= STEP
      }
      paint()
      quiet = inside === balls.length && unrest(balls) < 0.16 ? quiet + 1 : 0
      // Once everything lies still, one goes up by itself, to show what the title means.
      if (quiet >= 20 && visible && !shown) {
        shown = true
        const middle = balls.map(({ x, y }, index) => ({ index, y: Math.abs(x - width / 2) < width * 0.3 ? y : Infinity }))
        const { index } = middle.reduce((top, one) => (one.y < top.y ? one : top))
        setName(strains[index]!.name)
        lift(index)
      }
      if (visible && (held || quiet < 20)) ask()
    }
    const ask = () => {
      frame ||= requestAnimationFrame(tick)
    }
    const lift = (index: number) => {
      if (still) return
      const ball = balls[index]!
      held = {
        ball,
        x: ball.x,
        y: Math.max(ball.r, ball.y - Math.max(90, height * 0.28)),
        dx: 0,
        dy: 0,
        moved: 0,
        until: performance.now() + AIRBORNE * 1000,
      }
      wake()
    }
    const wake = () => {
      quiet = 0
      last = performance.now()
      ask()
    }

    if (still) stack()
    else wait()
    paint()
    box.dataset.ready = ''

    pile.current = {
      lift,
      shake: (force) => {
        if (still) return
        balls.slice(0, inside).forEach((ball, index) => {
          const noise = (index * 0.618034) % 1
          ball.py = ball.y + (5 + noise * 5) * force
          ball.px = ball.x + (noise - 0.5) * 9 * force
        })
        wake()
      },
    }

    const seen = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? false
        if (visible && !still) wake()
      },
      { threshold: 0.25 },
    )
    seen.observe(box)

    const at = (event: PointerEvent) => {
      const { left, top } = box.getBoundingClientRect()
      return { x: event.clientX - left, y: event.clientY - top }
    }
    const grab = (event: PointerEvent) => {
      if (still || event.pointerType !== 'mouse' || event.button !== 0) return
      const index = items.indexOf((event.target as HTMLElement).closest('a')!)
      const ball = balls[index]
      if (!ball) return
      shown = true
      picked.current = -1
      const { x, y } = at(event)
      held = { ball, x, y, dx: x - ball.x, dy: y - ball.y, moved: 0 }
      wake()
    }
    const move = (event: PointerEvent) => {
      if (!held || held.until) return
      const { x, y } = at(event)
      held.moved += Math.hypot(x - held.x, y - held.y)
      Object.assign(held, { x, y })
      if (held.moved > 6) box.dataset.dragging = ''
    }
    const drop = () => {
      if (!held || held.until) return
      held = null
      wake()
      setTimeout(() => delete box.dataset.dragging, 0)
    }
    const sized = new ResizeObserver(() => {
      // Hidden while the next page comes in: there is no floor to lie on, and working that out would hold up the next page.
      if (box.clientWidth === 0 || box.clientHeight === 0) return
      if (box.clientWidth === width && box.clientHeight === height) return
      held = null
      if (still) stack()
      else if (inside < balls.length) wait()
      else {
        // Turned or resized: they keep their places as far as the new floor allows, and settle before the reader's eyes.
        const [across, down] = [box.clientWidth / width, box.clientHeight / height]
        const r = size()
        balls.forEach((ball, index) => {
          ball.x *= across
          ball.y *= down
          ball.px = ball.x
          ball.py = ball.y
          ball.r = r * (0.86 + noiseOf(index) * 0.28)
        })
        fit()
        if (visible) wake()
      }
      paint()
    })
    sized.observe(box)
    box.addEventListener('pointerdown', grab)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', drop)
    window.addEventListener('pointercancel', drop)
    return () => {
      cancelAnimationFrame(frame)
      seen.disconnect()
      sized.disconnect()
      box.removeEventListener('pointerdown', grab)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', drop)
      window.removeEventListener('pointercancel', drop)
    }
  }, [still, strains])

  const title = name ?? 'Pick one up'
  return (
    <section className={styles.heap} aria-labelledby="heap-title">
      <h2 id="heap-title" className={styles.spoken}>
        Pick one up
      </h2>
      <p className={styles.title} aria-hidden="true" style={{ '--em': widthOf(title) } as React.CSSProperties}>
        {title}
      </p>
      <div className={styles.bar}>
        <p>
          All {strains.length} strains with a terpene profile are in this pile.{' '}
          <span className={styles.mouse}>
            Click one to open the strain{!still && ', or drag one to throw it'}.
          </span>
          <span className={styles.touch}>Tap one to see its name, and again to open it.</span>
        </p>
        <button
          type="button"
          onClick={() => {
            const one = strains[Math.floor(Math.random() * strains.length)]!
            router.push(`/strains/${one.id}`)
          }}
        >
          Open one at random
        </button>
        <Link href="/strains">Search them all</Link>
        {!still && (
          <button type="button" className={styles.shake} onPointerEnter={(event) => event.pointerType === 'mouse' && pile.current?.shake(0.22)} onClick={() => pile.current?.shake(1)}>
            Shake the pile
          </button>
        )}
      </div>
      <div
        ref={floor}
        className={styles.floor}
        aria-hidden="true"
        onPointerLeave={(event) => event.pointerType === 'mouse' && setName(null)}
        onClickCapture={(event) => {
          if (floor.current?.dataset.dragging !== undefined) event.preventDefault()
          // On touch the first tap picks one up, the second opens it.
          const touch = (event.nativeEvent as globalThis.PointerEvent).pointerType !== 'mouse' && event.detail > 0
          const link = (event.target as HTMLElement).closest('a')
          const index = link ? [...floor.current!.querySelectorAll('a')].indexOf(link) : -1
          if (!touch || index === -1 || index === picked.current) return
          event.preventDefault()
          picked.current = index
          setName(strains[index]!.name)
          pile.current?.lift(index)
        }}
      >
        <p ref={tag} className={styles.tag} hidden />
        {strains.map(({ id, name: label }) => (
          <Link
            key={id}
            href={`/strains/${id}`}
            tabIndex={-1}
            prefetch={false}
            draggable={false}
            title={label}
            onPointerEnter={(event) => event.pointerType === 'mouse' && floor.current?.dataset.dragging === undefined && setName(label)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- sized by Next's image route */}
            <img src={bloomSrc(id, 128)} srcSet={`${bloomSrc(id, 128)} 1x, ${bloomSrc(id, 256)} 2x`} alt="" width={440} height={440} loading="lazy" draggable={false} />
          </Link>
        ))}
      </div>
    </section>
  )
}
