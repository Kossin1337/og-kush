'use client'

import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { RESULT_LABEL } from '@/lib/paperResult'
import { COLOURS, type Colours, createPainter } from './crowdGl'
import styles from './TopicCrowd.module.scss'
import { boxOf, buildWorld, flight, type Study, type View } from './world'

/**
 * Where the words stand. `swing`: they change sides from step to step and the picture is as wide as the page.
 * `quiet`: a picture that never moves, for topics with little to show or much to worry about.
 */
export type Arrangement = 'right' | 'left' | 'swing' | 'quiet'

interface Props {
  studies: Study[]
  arrangement: Arrangement
  opening: ReactNode
  /**
   * An element with `data-step="<study id>"` brings the camera to that study, `data-step="cannabis"` or "terpene" to
   * that side, and `data-step="all"` shows every study. `data-turn` moves the picture to the left of a swinging page.
   */
  children: ReactNode
}

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)))
  return t * t * (3 - 2 * t)
}
const round = (value: number) => Math.round(value * 10) / 10

/** The colours the page sets as `--seed-…`, so a new ground needs no new code. */
function coloursOf(element: HTMLElement): Colours {
  const style = getComputedStyle(element)
  return Object.fromEntries(
    COLOURS.map((name) => {
      const hex = style.getPropertyValue(`--seed-${name}`).trim().replace('#', '')
      const full = hex.length === 3 ? [...hex].map((digit) => digit + digit).join('') : hex.padEnd(6, 'f')
      return [name, [0, 2, 4].map((at) => parseInt(full.slice(at, at + 2), 16) / 255)]
    }),
  ) as Colours
}

/**
 * Everyone who took part, as one seed each. The camera flies from study to study while the reader passes them, always
 * over the same plane, so twenty people look like few and five thousand like many.
 */
export default function TopicCrowd({ studies, arrangement, opening, children }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const dark = useRef<HTMLDivElement>(null)
  const names = useRef<HTMLUListElement>(null)
  const [ready, setReady] = useState<boolean | null>(null)
  const world = useMemo(() => buildWorld(studies, arrangement === 'quiet'), [studies, arrangement])
  const { left, top, right, bottom } = world.box

  useEffect(() => {
    const sheet = canvas.current!
    const painter = createPainter(sheet, world)
    setReady(Boolean(painter))
    if (!painter) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    const beside = window.matchMedia('(min-width: 68rem)')
    const steps = [...root.current!.querySelectorAll<HTMLElement>('[data-step]')]
    const labels = [...names.current!.children] as HTMLElement[]
    /** The heads each step is about. */
    const focus = steps.map(({ dataset: { step } }) => {
      const one = world.heads.filter(({ id, side }) => id === step || side === step)
      return new Set(one.length > 0 ? one : world.heads)
    })
    const whole = focus.map((set) => set.size === world.heads.length)
    const swing = () => arrangement === 'swing' && beside.matches
    painter.paint(coloursOf(root.current!))

    let [width, height] = [1, 1]
    let views: View[] = []
    let flights: ((t: number) => View)[] = []
    let at = -1
    let last = 0
    let began = 0
    let request = 0
    let visible = true

    const resize = () => {
      painter.resize()
      ;[width, height] = [sheet.clientWidth, sheet.clientHeight]
      const short = Math.min(width, height)
      const room = swing() ? width * 0.5 : width
      views = focus.map((set, step) => {
        const heads = [...set]
        // The quiet picture shows everyone all the time. Only the light moves.
        if (heads.length === 1 && arrangement !== 'quiet') {
          const head = heads[0]!
          return { x: head.x, y: head.y, across: Math.max((head.r * 2.5 * short) / Math.min(room, height), 7) }
        }
        const box = arrangement === 'quiet' ? world.box : boxOf(heads)
        const view = {
          x: (box.left + box.right) / 2,
          y: (box.top + box.bottom) / 2,
          across: Math.max(((box.right - box.left) * short) / (room * 0.86), ((box.bottom - box.top) * short) / (height * 0.78)),
        }
        // In the opening the picture stands a little lower, clear of the menu.
        return step === 0 && beside.matches ? { ...view, y: view.y - view.across * 0.03 } : view
      })
      flights = views.slice(1).map((view, index) => flight(views[index]!, view))
    }

    /** How far the reader is, counted in steps. Around each step the picture holds still for a while. */
    const goal = () => {
      const line = window.innerHeight * (beside.matches ? 0.5 : 0.72)
      const middles = steps.map((step) => {
        const box = step.getBoundingClientRect()
        return box.top + box.height / 2
      })
      const next = middles.findIndex((middle) => middle > line)
      if (next === 0) return 0
      if (next < 0) return steps.length - 1
      const part = (line - middles[next - 1]!) / (middles[next]! - middles[next - 1]!)
      return next - 1 + (still.matches ? Math.round(part) : smooth(0.22, 0.78, part))
    }

    const frame = (now: number) => {
      request = 0
      const wanted = goal()
      const pace = Math.min(0.05, (now - last) / 1000)
      last = now
      began ||= now
      at = at < 0 || still.matches ? wanted : at + (wanted - at) * (1 - Math.exp(-pace * 9))
      if (Math.abs(wanted - at) < 0.0005) at = wanted
      const open = still.matches ? 1 : Math.min(1, (now - began) / 1500)
      const index = Math.min(Math.floor(at), steps.length - 2)
      const part = at - index
      const view = { ...flights[index]!(part) }
      const between = (value: (step: number) => number) => value(index) * (1 - part) + value(index + 1) * part

      // On a swinging page the others would stand behind the words, so there they go out.
      const dim = swing() ? 0 : 0.17
      const lit = world.heads.map((head) => between((step) => (focus[step]!.has(head) ? 1 : dim)))
      // On small screens the picture stands above the text, on a dark ground of its own.
      const split = beside.matches && arrangement !== 'quiet' ? dark.current!.getBoundingClientRect().top - sheet.getBoundingClientRect().top : 0
      if (swing()) {
        const aside = between((step) => ('turn' in steps[step]!.dataset ? 0.24 : -0.24)) * width
        view.x += (aside * view.across) / Math.min(width, height)
      }
      painter.draw(view, split, lit, 1 - (1 - open) ** 3)

      // The groups get their names once all of them are in view on the dark ground.
      const named = between((step) => (whole[step] && step > 0 ? 1 : 0))
      names.current!.style.opacity = String(smooth(0.75, 1, named))
      if (named > 0.7) nameGroups(view)
      if (visible && (at !== wanted || open < 1)) ask()
    }

    /** Each name stands below its group, or above or beside it where it would cover someone. */
    const nameGroups = (view: View) => {
      const scale = Math.min(width, height) / view.across
      const placeX = (x: number) => (x - view.x) * scale + width / 2
      const placeY = (y: number) => (y - view.y) * scale + height / 2
      const heads = world.heads.map(({ x, y, r }) => ({ x: placeX(x), y: placeY(y), r: r * scale }))
      const taken: { x: number; y: number; w: number; h: number }[] = []
      world.groups.forEach((group, index) => {
        const label = labels[index]!
        const [w, h] = [label.offsetWidth, label.offsetHeight]
        const [x, left, right, top, bottom] = [placeX(group.x), placeX(group.left), placeX(group.right), placeY(group.top), placeY(group.bottom)]
        const middle = (top + bottom - h) / 2
        const spots = [
          [x - w / 2, bottom + 4],
          [x - w / 2, top - h - 4],
          [right + 4, middle],
          [left - w - 4, middle],
          [x - w * 0.15, bottom + 4],
          [x - w * 0.85, bottom + 4],
          [x - w * 0.15, top - h - 4],
          [x - w * 0.85, top - h - 4],
        ].map(([px = 0, py = 0]) => ({ x: px, y: py, w, h }))
        const free = (box: (typeof spots)[number]) =>
          box.x >= 0 &&
          box.y >= 0 &&
          box.x + w <= width &&
          box.y + h <= height &&
          !taken.some((other) => box.x < other.x + other.w + 4 && other.x < box.x + w + 4 && box.y < other.y + other.h && other.y < box.y + h) &&
          !heads.some((head) => {
            const nearX = Math.min(box.x + w, Math.max(box.x, head.x))
            const nearY = Math.min(box.y + h - 4, Math.max(box.y + 4, head.y))
            return Math.hypot(head.x - nearX, head.y - nearY) < head.r
          })
        const spot = spots.find(free)
        // The list beside the picture says it as well, so a name without room can stay away.
        label.style.visibility = spot ? 'visible' : 'hidden'
        if (!spot) return
        taken.push(spot)
        label.style.transform = `translate(${round(spot.x)}px, ${round(spot.y)}px)`
      })
    }

    const ask = () => {
      request ||= requestAnimationFrame(frame)
    }
    const fit = () => {
      resize()
      ask()
    }
    const watch = new ResizeObserver(fit)
    watch.observe(sheet)
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true
      if (visible) ask()
    })
    seen.observe(sheet)
    const lost = () => setReady(false)
    window.addEventListener('scroll', ask, { passive: true })
    sheet.addEventListener('webglcontextlost', lost)
    fit()
    return () => {
      cancelAnimationFrame(request)
      watch.disconnect()
      seen.disconnect()
      window.removeEventListener('scroll', ask)
      sheet.removeEventListener('webglcontextlost', lost)
      painter.dispose()
    }
  }, [world, arrangement])

  return (
    <div ref={root} className={styles.crowd} data-arrange={arrangement}>
      <div className={styles.light} data-step="all">
        {opening}
      </div>
      <div className={styles.picture} data-plain={ready === false || undefined} aria-hidden="true">
        <canvas ref={canvas} />
        {/* Without WebGL or JavaScript: one circle per study, at the same scale. */}
        <svg viewBox={[left, top, right - left, bottom - top].map(round).join(' ')}>
          {world.heads.map(({ id, x, y, r, result, side, faint }) => (
            <circle
              key={id}
              cx={round(x)}
              cy={round(y)}
              r={round(r)}
              data-result={result}
              data-side={side}
              data-faint={faint || undefined}
            />
          ))}
        </svg>
        <ul ref={names}>
          {world.groups.map(({ side, result, count }) => (
            <li key={side + result} data-side={side}>
              {RESULT_LABEL[result]}: {count}
            </li>
          ))}
        </ul>
      </div>
      <div ref={dark} className={styles.dark}>
        {children}
      </div>
    </div>
  )
}
