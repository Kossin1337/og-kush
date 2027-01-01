'use client'

import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { RESULT_LABEL } from '@/lib/paperResult'
import { COLOURS, type Colours, createPainter } from './crowdGl'
import styles from './TopicCrowd.module.scss'
import { boxOf, buildWorld, flight, type Study, type View } from './world'

/**
 * Which side the picture has to itself. `quiet`: on the right, and it never moves, for topics with little to show or much
 * to worry about.
 */
export type Arrangement = 'right' | 'left' | 'quiet'

interface Shown {
  view: View
  /** How brightly each head shines. */
  lit: number[]
  /** 0 to 1: how clearly the groups' names show. */
  names: number
}

interface Props {
  studies: Study[]
  arrangement: Arrangement
  opening: ReactNode
  /**
   * An element with `data-step="<study id>"` brings the camera to that study, several ids to all of them together,
   * `data-step="cannabis"` or "terpene" to that side, and `data-step="all"` shows every study. Steps may lie inside each other.
   */
  children: ReactNode
}

/** A flight takes this many milliseconds, and always runs to its end. */
const FLIGHT = 1150
/** How far past the edge of a step the reader must be before the camera leaves, as a share of the window. */
const SLACK = 0.04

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
 * Everyone who took part, as one seed each. When the reader reaches a study, the camera flies there by the clock and
 * lands, wherever the page stops. It is always the same plane, so twenty people look like few and five thousand like many.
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
      const wanted = step!.split(' ')
      const one = world.heads.filter(({ id, side }) => wanted.includes(id) || side === step)
      return new Set(one.length > 0 ? one : world.heads)
    })
    const whole = focus.map((set) => set.size === world.heads.length)
    painter.paint(coloursOf(root.current!))

    let [width, height] = [1, 1]
    let views: View[] = []
    /** What the picture shows now, and where the running flight started and leads. */
    let shown: Shown | null = null
    let from: Shown | null = null
    let way: ((t: number) => View) | null = null
    let goal = 0
    let left = 0
    let began = 0
    let request = 0
    let visible = true

    const resize = () => {
      painter.resize()
      ;[width, height] = [sheet.clientWidth, sheet.clientHeight]
      const short = Math.min(width, height)
      views = focus.map((set, step) => {
        const heads = [...set]
        // The quiet picture shows everyone all the time. Only the light moves.
        if (heads.length === 1 && arrangement !== 'quiet') {
          const head = heads[0]!
          return { x: head.x, y: head.y, across: Math.max((head.r * 2.5 * short) / Math.min(width, height), 7) }
        }
        const box = arrangement === 'quiet' ? world.box : boxOf(heads)
        const view = {
          x: (box.left + box.right) / 2,
          y: (box.top + box.bottom) / 2,
          across: Math.max(((box.right - box.left) * short) / (width * 0.86), ((box.bottom - box.top) * short) / (height * 0.78)),
        }
        // A few sheets need no more than half the picture.
        if (!whole[step]) view.across = Math.max(view.across, 16)
        // In the opening the picture stands a little lower, clear of the menu.
        return step === 0 && beside.matches ? { ...view, y: view.y - view.across * 0.03 } : view
      })
      // Whatever was under way, a new size starts from its end.
      shown = null
    }

    /** The step the reader is at: the last one whose top has passed the reading line. */
    const stepAt = () => {
      const high = window.innerHeight
      const line = high * (beside.matches ? 0.5 : 0.72)
      const tops = steps.map((step) => step.getBoundingClientRect().top - line)
      const passed = (slack: number) => Math.max(0, tops.findLastIndex((top) => top <= slack))
      // Near an edge the camera stays where it is, so a trembling finger cannot send it back and forth.
      return Math.min(Math.max(goal, passed(-SLACK * high)), passed(SLACK * high))
    }

    const rest = (step: number): Shown => ({
      view: views[step]!,
      // The others stay as a glow. In the quiet picture that is how one sees who is meant.
      lit: world.heads.map((head) => (focus[step]!.has(head) ? 1 : 0.17)),
      names: whole[step] && step > 0 ? 1 : 0,
    })

    const frame = (now: number) => {
      request = 0
      // The page may be gone already while its last picture was still asked for.
      if (!dark.current || !names.current) return
      began ||= now
      const next = stepAt()
      if (!shown || still.matches) {
        goal = next
        shown = rest(goal)
        from = null
      } else if (next !== goal) {
        goal = next
        from = shown
        way = flight(from.view, views[goal]!)
        left = now
      }
      if (from) {
        const part = Math.min(1, (now - left) / FLIGHT)
        // Off quickly, and down gently.
        const along = (1 - Math.cos(Math.PI * part ** 0.8)) / 2
        const to = rest(goal)
        const mix = (a: number, b: number) => a + (b - a) * along
        shown = {
          view: way!(along),
          lit: to.lit.map((light, index) => mix(from!.lit[index]!, light)),
          names: to.names * Math.max(0, along * 4 - 3),
        }
        if (part === 1) {
          shown = to
          from = null
        }
      }
      const open = still.matches ? 1 : Math.min(1, (now - began) / 1500)
      // On small screens the picture stands above the text, on a dark ground of its own.
      const split = beside.matches && arrangement !== 'quiet' ? dark.current!.getBoundingClientRect().top - sheet.getBoundingClientRect().top : 0
      painter.draw(shown.view, split, shown.lit, 1 - (1 - open) ** 3)

      // The groups get their names once all of them are in view on the dark ground.
      names.current!.style.opacity = String(shown.names)
      if (shown.names > 0) nameGroups(shown.view, split)
      if (visible && (from || open < 1)) ask()
    }

    /** Each name stands below its group, or above or beside it where it would cover someone. */
    const nameGroups = (view: View, split: number) => {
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
          // The names are written for the dark ground.
          box.y >= Math.max(0, split) &&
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
          {world.heads.map(({ id, x, y, r, result, side, faint, count, hollow = 0 }) => (
            <circle
              key={id}
              cx={round(x)}
              cy={round(y)}
              r={round(r * Math.sqrt(1 - hollow / count))}
              data-result={result}
              data-side={side}
              data-faint={faint || undefined}
            />
          ))}
          {world.heads.map(({ id, x, y, r, hollow }) => hollow && <circle key={id} cx={round(x)} cy={round(y)} r={round(r)} data-hollow="" />)}
        </svg>
        <ul ref={names}>
          {world.groups.map(({ side, result, about }) => (
            <li key={side + result} data-side={side}>
              {result === 'sheets' ? 'Drawn as sheets' : `${RESULT_LABEL[result]}${about ? `: ${about}` : ''}`}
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
