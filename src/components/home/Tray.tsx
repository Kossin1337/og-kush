'use client'

import { animate, type AnimationPlaybackControls } from 'framer-motion'
import Link from 'next/link'
import { type CSSProperties, type PointerEvent, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { fitName } from '@/components/strains/nameSize'
import { useStill } from '@/components/history/useStill'
import type { StrainCardData } from '@/lib/strainCards'
import { terpeneColor } from '@/lib/terpeneColors'
import styles from './Tray.module.scss'

interface Props {
  strains: StrainCardData[]
  total: number
}

const useBrowserLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))

/** How large a bloom is when it lies `d` places behind the one in hand. */
const FAR = 0.2
const FALL = 1.05
const sizeAt = (d: number) => (d <= 0 ? 1 - d * 0.12 : FAR + (1 - FAR) * Math.exp(-FALL * d))
/** How far along it lies, in widths of the large bloom: the sum of the sizes before it. */
const alongAt = (d: number) => (d <= 0 ? d : FAR * d + ((1 - FAR) * (1 - Math.exp(-FALL * d))) / FALL)

const sentence = ({ type, aromas }: StrainCardData) =>
  [type && `${type.charAt(0).toUpperCase()}${type.slice(1)}.`, aromas.length > 0 && `Smells ${aromas.join(', ')}.`].filter(Boolean).join(' ')

/**
 * Specimens in a line. The nearest one is in hand, the rest wait behind it, and they roll forward as the row scrolls.
 * It is an ordinary scrolling list underneath: swipe, wheel, drag, Tab and the two buttons all move the same thing.
 */
export default function Tray({ strains, total }: Props) {
  const row = useRef<HTMLUListElement>(null)
  const glide = useRef<AnimationPlaybackControls | null>(null)
  const drag = useRef<{ x: number; at: number; moved: number; speed: number; time: number } | null>(null)
  const [active, setActive] = useState(0)
  const still = useStill()

  useBrowserLayout(() => {
    const list = row.current
    if (!list) return
    const items = [...list.children] as HTMLElement[]
    const arts = items.map((item) => item.querySelector<HTMLElement>('[data-art]')!)
    let frame = 0
    let last = list.scrollLeft
    let lean = 0

    const draw = () => {
      frame = 0
      const width = items[0]!.offsetWidth
      const at = list.scrollLeft / width
      const speed = list.scrollLeft - last
      last = list.scrollLeft
      lean += (clamp(speed * 0.45, -26, 26) - lean) * 0.2
      const reach = parseFloat(getComputedStyle(list).getPropertyValue('--reach')) || 1
      items.forEach((_, index) => {
        const d = index - at
        const size = sizeAt(d)
        const shift = alongAt(d) * width * reach - d * width
        const lift = (1 - size) * width * -0.2
        const roll = still ? 0 : clamp(d, -1.5, 2.5) * 26 - lean * size
        arts[index]!.style.transform = `translate3d(${shift}px, ${lift}px, 0) scale(${size}) rotate(${roll}deg)`
        items[index]!.style.zIndex = String(items.length - Math.round(Math.abs(d)))
      })
      setActive(clamp(Math.round(at), 0, items.length - 1))
      if (Math.abs(lean) > 0.05 || Math.abs(speed) > 0.1) frame = requestAnimationFrame(draw)
    }
    const ask = () => {
      frame ||= requestAnimationFrame(draw)
    }
    draw()
    list.addEventListener('scroll', ask, { passive: true })
    window.addEventListener('resize', ask)
    return () => {
      cancelAnimationFrame(frame)
      list.removeEventListener('scroll', ask)
      window.removeEventListener('resize', ask)
    }
  }, [still])

  /** Rolls to one bloom. Snapping is off on the way, or the browser would fight the animation. */
  const go = (index: number, speed = 0) => {
    const list = row.current
    if (!list) return
    glide.current?.stop()
    const target = clamp(index, 0, strains.length - 1) * (list.children[0] as HTMLElement).offsetWidth
    if (still) {
      list.scrollLeft = target
      return
    }
    list.style.scrollSnapType = 'none'
    glide.current = animate(list.scrollLeft, target, {
      type: 'spring',
      stiffness: 90,
      damping: 20,
      velocity: speed,
      restDelta: 0.5,
      onUpdate: (value) => {
        list.scrollLeft = value
      },
      onComplete: () => {
        list.style.scrollSnapType = ''
      },
    })
  }
  const letGo = () => {
    glide.current?.stop()
    if (row.current) row.current.style.scrollSnapType = ''
  }

  // Touch keeps the browser's own swipe. A mouse gets a grip with momentum.
  const grab = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return letGo()
    glide.current?.stop()
    row.current!.style.scrollSnapType = 'none'
    drag.current = { x: event.clientX, at: row.current!.scrollLeft, moved: 0, speed: 0, time: event.timeStamp }
  }
  useEffect(() => {
    const move = (event: globalThis.PointerEvent) => {
      const now = drag.current
      const list = row.current
      if (!now || !list) return
      const before = list.scrollLeft
      now.moved = Math.max(now.moved, Math.abs(event.clientX - now.x))
      if (now.moved > 5) list.dataset.dragging = ''
      list.scrollLeft = now.at - (event.clientX - now.x) * 1.25
      const elapsed = Math.max(event.timeStamp - now.time, 1)
      now.speed = now.speed * 0.6 + ((list.scrollLeft - before) / elapsed) * 1000 * 0.4
      now.time = event.timeStamp
    }
    const drop = (event: globalThis.PointerEvent) => {
      const now = drag.current
      const list = row.current
      if (!now || !list) return
      drag.current = null
      const speed = event.timeStamp - now.time > 90 ? 0 : now.speed
      const width = (list.children[0] as HTMLElement).offsetWidth
      go(Math.round((list.scrollLeft + speed * 0.32) / width), speed)
      // The click that ends a drag must not open a strain.
      setTimeout(() => delete list.dataset.dragging, 0)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', drop)
    window.addEventListener('pointercancel', drop)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', drop)
      window.removeEventListener('pointercancel', drop)
    }
  })

  const strain = strains[active]!
  const { lines, one, two } = fitName(strain.name)
  // The shortest name is set largest, and the page keeps room for it so that nothing moves from name to name.
  const shortest = Math.min(...strains.map(({ name }) => fitName(name).two))

  return (
    <section className={styles.tray} aria-labelledby="tray-title" style={{ '--lead': terpeneColor(strain.top[0]?.id ?? ''), '--shortest': shortest } as CSSProperties}>
      <header>
        <h2 id="tray-title">Names you know</h2>
        <p>
          We hold the terpene profiles of {total} strains. For some a lab gave amounts, for the others we only know the order.{' '}
          <Link href="/strains">See them all</Link>
        </p>
      </header>

      <p key={strain.id} className={styles.name} aria-hidden="true" style={{ '--one': one, '--two': two } as CSSProperties} data-still={still || undefined}>
        {lines.map((line, row) => (
          <span key={line}>
            {[...line].map((letter, index) => (
              <b key={index} style={{ '--i': index + row * 3 } as CSSProperties}>
                {letter === ' ' ? '\u00a0' : letter}
              </b>
            ))}{' '}
          </span>
        ))}
      </p>

      <ul
        ref={row}
        className={styles.row}
        onPointerDown={grab}
        onWheel={letGo}
        onClickCapture={(event) => {
          if (row.current?.dataset.dragging !== undefined) event.preventDefault()
        }}
      >
        {strains.map((item, index) => (
          <li key={item.id}>
            <Link
              href={`/strains/${item.id}`}
              data-art
              data-active={index === active || undefined}
              draggable={false}
              onFocus={(event) => event.currentTarget.matches(':focus-visible') && go(index)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
              <img src={`/blooms/${item.id}.webp`} alt="" width={440} height={440} loading="lazy" draggable={false} />
              <span className={styles.spoken}>
                {item.name}. {sentence(item)}{' '}
                {item.top.map(({ name, share }) => (share === null ? name : `${name} ${share}%`)).join(', ')}.
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className={styles.label}>
        <div className={styles.facts} aria-hidden="true">
          <p>{sentence(strain)}</p>
          <ul>
            {strain.top.map(({ id, name, share }) => (
              <li key={id} style={{ '--c': terpeneColor(id) } as CSSProperties}>
                <i data-ring={share === null || undefined} />
                {name}
                {share !== null && <b>{share}%</b>}
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.controls}>
          <button type="button" aria-label="Previous strain" disabled={active === 0} onClick={() => go(active - 1)}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M10 3 5 8l5 5" />
            </svg>
          </button>
          <button type="button" aria-label="Next strain" disabled={active === strains.length - 1} onClick={() => go(active + 1)}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m6 3 5 5-5 5" />
            </svg>
          </button>
          <Link href={`/strains/${strain.id}`}>Open {strain.name}</Link>
        </div>
      </div>
    </section>
  )
}
