'use client'

import Link from 'next/link'
import { type CSSProperties, useEffect, useRef } from 'react'
import ResultMark from '@/components/research/ResultMark'
import { RESULT_LABEL } from '@/lib/paperResult'
import { createCrowd } from './crowdCanvas'
import { huddle } from './huddle'
import { GROUPS, type Trial } from './trials'
import styles from './Crowd.module.scss'

interface Props {
  trials: Trial[]
  /** Trials told one at a time, in this order. */
  featured: string[]
  papers: number
}

const HEADING: Record<(typeof GROUPS)[number], string> = {
  null: 'found no effect',
  mixed: 'had a mixed result',
  safety: 'raised a safety concern',
  effect: 'found an effect',
}

const round = (n: number) => Math.round(n * 100) / 100
/** A line without length and with round ends is a dot, so a whole crowd fits in one short path. */
const dots = (spots: [number, number][]) => spots.map(([x, y]) => `M${round(x)} ${round(y)}h0`).join('')

/** The same people as the canvas draws, for readers without motion or script. */
function People({ trial, widest }: { trial: Trial; widest?: number }) {
  const { spots, width, height } = huddle(trial.groups)
  const singled = widest !== undefined && trial.marked > 0
  const triangles = trial.result !== 'safety' ? [] : singled ? spots.slice(0, trial.marked) : spots
  const plain = dots(spots.slice(triangles.length))
  return (
    <svg
      viewBox={[-width / 2, -height / 2, width, height].map(round).join(' ')}
      // One person is as large in every story, so ten people look like few.
      style={widest ? { width: `${round((width / widest) * 100)}%` } : undefined}
      aria-hidden="true"
      data-result={singled ? undefined : trial.result}
    >
      <path className={styles.dots} d={plain} />
      {(trial.result === 'null' || trial.result === 'mixed') && <path className={styles.holes} d={plain} />}
      {trial.result === 'mixed' && <path className={styles.halves} d={spots.map(([x, y]) => `M${round(x)} ${round(y - 0.42)}a.42.42 0 0 1 0 .84z`).join('')} />}
      <path className={styles.triangles} d={triangles.map(([x, y]) => `M${round(x)} ${round(y - 0.47)}l.45.83h-.9z`).join('')} />
    </svg>
  )
}

/** Everyone who took part in the human trials, one mark each: first as a number, then trial by trial, then all at once. */
export default function Crowd({ trials, featured, papers }: Props) {
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const widest = Math.max(...trials.filter(({ id }) => featured.includes(id)).map(({ groups }) => huddle(groups).width))
  const total = trials.reduce((sum, { people }) => sum + people, 0)

  useEffect(() => {
    const root = section.current
    const surface = canvas.current
    if (!root || !surface) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const find = (name: string) => [...root.querySelectorAll<HTMLElement>(`[data-box='${name}']`)]
    let stop = () => {}

    const start = () => {
      const crowd = createCrowd(surface, trials, { number: find('number')[0]!, steps: find('step'), all: find('all') })
      let frame = 0
      let visible = false
      const draw = (now: number) => {
        frame = 0
        if (crowd.frame(now) && visible) ask()
      }
      const ask = () => {
        frame ||= requestAnimationFrame(draw)
      }
      const resize = () => {
        crowd.resize()
        ask()
      }
      const point = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return
        crowd.point(event.clientX, event.clientY)
        ask()
      }
      const leave = () => {
        crowd.point(-1, -1)
        ask()
      }
      const seen = new IntersectionObserver(([entry]) => {
        visible = entry?.isIntersecting ?? false
        if (visible) ask()
      })
      seen.observe(root)
      root.dataset.live = ''
      window.addEventListener('scroll', ask, { passive: true })
      const sized = new ResizeObserver(resize)
      sized.observe(surface)
      root.addEventListener('pointermove', point)
      root.addEventListener('pointerleave', leave)
      return () => {
        delete root.dataset.live
        cancelAnimationFrame(frame)
        seen.disconnect()
        sized.disconnect()
        window.removeEventListener('scroll', ask)
        root.removeEventListener('pointermove', point)
        root.removeEventListener('pointerleave', leave)
      }
    }
    const apply = () => {
      stop()
      stop = motion.matches ? () => {} : start()
    }
    // The number is drawn in the display face, so wait for it.
    let gone = false
    document.fonts.ready.then(() => {
      if (!gone) apply()
    })
    motion.addEventListener('change', apply)
    return () => {
      gone = true
      motion.removeEventListener('change', apply)
      stop()
    }
  }, [trials])

  return (
    <section ref={section} className={styles.crowd} aria-labelledby="crowd-title">
      <div className={styles.stage} aria-hidden="true">
        <canvas ref={canvas} className={styles.canvas} />
      </div>

      <div className={styles.opening}>
        <h2 id="crowd-title">What happened when people took part</h2>
        <p className={styles.lead}>Every mark is one person from the {trials.length} human trials in our library.</p>
        <p className={styles.number} data-box="number">
          {total.toLocaleString('en')}
        </p>
      </div>

      {featured.map((id) => {
        const index = trials.findIndex((trial) => trial.id === id)
        const trial = trials[index]
        if (!trial) return null
        return (
          <article key={id} className={styles.step}>
            <div className={styles.box} data-box="step" data-trial={index}>
              <People trial={trial} widest={widest} />
              {trial.groups.length > 1 && (
                <p className={styles.split}>
                  <span>
                    {trial.groups[0]} took CBD, <b>{trial.marked} had raised liver enzymes</b>
                  </span>
                  <span>{trial.groups[1]} took placebo, none did</span>
                </p>
              )}
            </div>
            <div className={styles.text}>
              <h3>
                {trial.people} people <span>{trial.topic}</span>
              </h3>
              <p className={styles.tag} data-result={trial.result}>
                <ResultMark result={trial.result} size={16} />
                {RESULT_LABEL[trial.result]}
              </p>
              <p>{trial.finding}</p>
              <p className={styles.limits}>{trial.limits}</p>
              <Link href={`/research/${trial.id}`}>Open the study</Link>
            </div>
          </article>
        )
      })}

      <div className={styles.overview}>
        {GROUPS.map((result) => {
          const group = trials.filter((trial) => trial.result === result)
          return (
            <div key={result} className={styles.group} data-result={result}>
              <h3>
                <b>{group.length}</b> {HEADING[result]}
              </h3>
              <ul>
                {group.map((trial) => (
                  <li key={trial.id} style={{ '--w': huddle(trial.groups).width, '--h': huddle(trial.groups).height } as CSSProperties}>
                    <Link href={`/research/${trial.id}`}>
                      <span className={styles.small} data-box="all" data-order={trials.indexOf(trial)}>
                        <People trial={trial} />
                      </span>
                      <strong>{trial.topic}</strong>
                      <span>{trial.people} people</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
        <p>
          The shape is the result of the whole trial, not of each person. An effect can be good or bad, and one trial is
          never the last word.
        </p>
        <Link className={styles.more} href="/research">
          Browse all {papers} papers
        </Link>
      </div>
    </section>
  )
}
