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

/** The last thing on the page: every strain poured out on the floor. Point at one for its name, throw it, or open it. */
export default function Heap({ strains }: Props) {
  const floor = useRef<HTMLDivElement>(null)
  const shake = useRef<(() => void) | null>(null)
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
    let held: { ball: Ball; x: number; y: number; dx: number; dy: number; moved: number } | null = null

    const size = () => {
      width = box.clientWidth
      height = box.clientHeight
      // Covers the same part of the floor on every screen, but never too small for a finger.
      return Math.max(23, Math.min(58, Math.sqrt((width * height * 0.5) / (items.length * Math.PI))))
    }
    const pour = () => {
      const r = size()
      const across = Math.max(1, Math.floor(width / (r * 2.3)))
      balls = items.map((_, index) => {
        const noise = (index * 0.618034) % 1
        const x = ((index % across) + 0.5 + (noise - 0.5) * 0.5) * (width / across)
        const y = -r * 2 - Math.floor(index / across) * r * 2.5 - noise * r * 2
        return { x, y, px: x - (noise - 0.5) * 2, py: y, r: r * (0.86 + noise * 0.28), turn: (noise - 0.5) * 2 }
      })
      items.forEach((item, index) => {
        item.style.width = item.style.height = `${balls[index]!.r * 2.16}px`
      })
    }
    const paint = () => {
      items.forEach((item, index) => {
        const { x, y, r, turn } = balls[index]!
        item.style.transform = `translate3d(${x - r * 1.08}px, ${y - r * 1.08}px, 0) rotate(${turn}rad)`
      })
    }
    const settle = () => {
      for (let i = 0; i < 900; i++) stepPile(balls, width, height, null)
      paint()
    }

    const tick = (now: number) => {
      frame = 0
      let passed = Math.min(0.04, (now - last) / 1000)
      last = now
      while (passed > 0) {
        if (held) {
          const { ball } = held
          ball.px = ball.x
          ball.py = ball.y
          ball.x += (held.x - held.dx - ball.x) * 0.25
          ball.y += (Math.min(height - ball.r, held.y - held.dy) - ball.y) * 0.25
        }
        stepPile(balls, width, height, held?.ball ?? null)
        passed -= STEP
      }
      paint()
      quiet = unrest(balls) < 0.16 ? quiet + 1 : 0
      if (visible && (held || quiet < 20)) ask()
    }
    const ask = () => {
      frame ||= requestAnimationFrame(tick)
    }
    const wake = () => {
      quiet = 0
      last = performance.now()
      ask()
    }

    pour()
    box.dataset.ready = ''
    if (still) {
      settle()
    } else paint()

    shake.current = () => {
      if (still) return
      balls.forEach((ball, index) => {
        const noise = (index * 0.618034) % 1
        ball.py = ball.y + 5 + noise * 5
        ball.px = ball.x + (noise - 0.5) * 9
      })
      wake()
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
      const { x, y } = at(event)
      held = { ball, x, y, dx: x - ball.x, dy: y - ball.y, moved: 0 }
      wake()
    }
    const move = (event: PointerEvent) => {
      if (!held) return
      const { x, y } = at(event)
      held.moved += Math.hypot(x - held.x, y - held.y)
      Object.assign(held, { x, y })
      if (held.moved > 6) box.dataset.dragging = ''
    }
    const drop = () => {
      if (!held) return
      held = null
      wake()
      setTimeout(() => delete box.dataset.dragging, 0)
    }
    const sized = new ResizeObserver(() => {
      if (box.clientWidth === width && box.clientHeight === height) return
      pour()
      settle()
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
        <p>All {strains.length} strains we have a profile for.</p>
        <button
          type="button"
          onClick={() => {
            const one = strains[Math.floor(Math.random() * strains.length)]!
            router.push(`/strains/${one.id}`)
          }}
        >
          Surprise me
        </button>
        <Link href="/strains">Search them all</Link>
        {!still && (
          <button type="button" className={styles.shake} onClick={() => shake.current?.()}>
            Shake
          </button>
        )}
      </div>
      <div
        ref={floor}
        className={styles.floor}
        aria-hidden="true"
        onPointerLeave={() => setName(null)}
        onClickCapture={(event) => {
          if (floor.current?.dataset.dragging !== undefined) event.preventDefault()
        }}
      >
        {strains.map(({ id, name: label }) => (
          <Link
            key={id}
            href={`/strains/${id}`}
            tabIndex={-1}
            prefetch={false}
            draggable={false}
            title={label}
            onPointerEnter={() => floor.current?.dataset.dragging === undefined && setName(label)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- sized by Next's image route */}
            <img src={bloomSrc(id, 128)} srcSet={`${bloomSrc(id, 128)} 1x, ${bloomSrc(id, 256)} 2x`} alt="" width={440} height={440} loading="lazy" draggable={false} />
          </Link>
        ))}
      </div>
    </section>
  )
}
