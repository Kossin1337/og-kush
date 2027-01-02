'use client'

import Link from 'next/link'
import { type CSSProperties, useEffect, useRef } from 'react'
import ResultMark from '@/components/research/ResultMark'
import { widthOf } from '@/components/strains/nameSize'
import { RESULT_VERB, resultLabel } from '@/lib/paperResult'
import { SUBSTANCE_LABEL, SUBSTANCE_SHORT, SUBSTANCES, type Substance } from '@/lib/paperSubstance'
import { createCrowd, holds, RING } from './crowdCanvas'
import { huddle } from './huddle'
import { GROUPS, isTiny, placeboFrom, type Trial } from './trials'
import styles from './Crowd.module.scss'

interface Props {
  trials: Trial[]
  /** Trials told one at a time, in this order. */
  featured: string[]
  /** The pages that answer one question each, in groups. */
  topics: { area: string; pages: { href: string; name: string }[] }[]
}

/** The same condition as the `pinned` mixin. Otherwise the trials simply follow each other, as drawings. */
const PINNED = ['(min-width: 48rem) and (min-height: 38rem)', '(max-width: 47.99rem) and (min-device-height: 47rem)']
  .map((size) => `(prefers-reduced-motion: no-preference) and (scripting: enabled) and ${size}`)
  .join(', ')

/** How many trials of each result are named. The others are a pointer or a tap away. */
const NAMED = 4

/** Where the crowd stands, one trial after the other. On a phone that is above or below the words. */
const PLACES = ['left', 'right', 'top', 'bottom', 'middle']

const round = (n: number) => Math.round(n * 100) / 100
/** A line without length and with round ends is a dot, so a whole crowd fits in one short path. */
const dots = (spots: [number, number][]) => spots.map(([x, y]) => `M${round(x)} ${round(y)}h0`).join('')

/** Whether cannabis was part of it: no ring, a broken ring for terpenes with cannabinoids, a full ring without cannabis. */
function Ring({ substance, radius, stroke }: { substance: Substance; radius: number; stroke: number }) {
  if (substance === 'cannabis') return null
  return <circle r={round(radius)} fill="none" stroke="currentColor" strokeWidth={stroke} strokeDasharray={substance === 'both' ? round((radius * Math.PI) / 9) : undefined} />
}

function SubstanceMark({ substance }: { substance: Substance }) {
  return (
    <svg className={styles.ring} viewBox="-.5 -.5 1 1" aria-hidden="true">
      <circle r="0.17" fill="currentColor" />
      <Ring substance={substance} radius={0.42} stroke={0.12} />
    </svg>
  )
}

/** The same people as the canvas draws, for readers without motion or script. */
function People({ trial, told = false }: { trial: Trial; told?: boolean }) {
  const { spots, width, height } = huddle(trial.groups)
  const singled = told && trial.marked > 0
  const triangles = trial.result !== 'safety' ? [] : singled ? spots.slice(0, trial.marked) : spots
  const tiny = !told && isTiny(trial)
  const plain = dots(spots.slice(triangles.length, placeboFrom(trial)))
  const placebo = dots(spots.slice(placeboFrom(trial)))
  return (
    <svg
      viewBox={[-width / 2, -height / 2, width, height].map(round).join(' ')}
      style={{ '--w': round(width) } as CSSProperties}
      aria-hidden="true"
    >
      <path className={styles.dots} d={plain} data-small={singled || undefined} data-tiny={tiny || undefined} />
      {(trial.result === 'null' || trial.result === 'mixed') && <path className={styles.holes} d={plain} />}
      {placebo && (
        <>
          <path className={styles.dots} d={placebo} data-small={singled || undefined} />
          <path className={styles.holes} d={placebo} data-thin data-small={singled || undefined} />
        </>
      )}
      {trial.result === 'mixed' && <path className={styles.halves} d={spots.map(([x, y]) => `M${round(x)} ${round(y - 0.42)}a.42.42 0 0 1 0 .84z`).join('')} />}
      <path
        className={styles.triangles}
        d={triangles.map(([x, y]) => (singled ? `M${round(x)} ${round(y - 0.7)}l.68 1.25h-1.36z` : `M${round(x)} ${round(y - 0.47)}l.45.83h-.9z`)).join('')}
      />
      <Ring substance={trial.substance} radius={width / 2 + RING.gap} stroke={RING.stroke} />
    </svg>
  )
}

/** Everyone who took part in the human trials, one mark each: first as a number, then trial by trial, then all at once. */
export default function Crowd({ trials, featured, topics }: Props) {
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const told = featured.flatMap((id) => trials.find((trial) => trial.id === id) ?? [])
  const widest = Math.max(...told.map(({ groups }) => huddle(groups).width))
  const number = trials.reduce((sum, { people }) => sum + people, 0).toLocaleString('en')

  useEffect(() => {
    const root = section.current
    const surface = canvas.current
    if (!root || !surface) return
    const pinned = window.matchMedia(PINNED)
    const find = (name: string) => [...root.querySelectorAll<HTMLElement>(name === 'scene' ? '[data-scene]' : `[data-box='${name}']`)]
    let stop = () => {}

    const start = () => {
      const crowd = createCrowd(surface, trials, { number: find('number')[0]!, track: track.current!, scenes: find('scene'), steps: find('step'), all: find('all') })
      let frame = 0
      let visible = false
      /** Frames in a row that broke off. One must not end the animation, but a picture that always breaks may not run on forever. */
      let failed = 0
      const draw = (now: number) => {
        frame = 0
        let moving = true
        try {
          moving = crowd.frame(now)
          failed = 0
        } catch (error) {
          if (failed++ === 0) console.error(error)
        }
        if (moving && visible && failed < 120) ask()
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
      // A page above that grows moves the trials without a scroll, and they would wait for the next one to gather.
      const moved = new ResizeObserver(ask)
      moved.observe(document.body)
      const reached = new IntersectionObserver(ask)
      find('all').forEach((box) => reached.observe(box))
      root.addEventListener('pointermove', point)
      root.addEventListener('pointerleave', leave)
      return () => {
        delete root.dataset.live
        cancelAnimationFrame(frame)
        seen.disconnect()
        sized.disconnect()
        moved.disconnect()
        reached.disconnect()
        window.removeEventListener('scroll', ask)
        root.removeEventListener('pointermove', point)
        root.removeEventListener('pointerleave', leave)
      }
    }
    const apply = () => {
      stop()
      stop = pinned.matches ? start() : () => {}
    }
    // The number is drawn in the display face, so wait for it.
    let gone = false
    document.fonts.ready.then(() => {
      if (!gone) apply()
    })
    pinned.addEventListener('change', apply)
    return () => {
      gone = true
      pinned.removeEventListener('change', apply)
      stop()
    }
  }, [trials])

  /** Trials that wait their turn cannot be seen, so Tab brings up the one whose link it reaches. */
  const show = (index: number) => {
    const box = track.current!
    if (!window.matchMedia(PINNED).matches) return
    const { top, height } = box.getBoundingClientRect()
    const lengths = holds(told.length)
    const sum = (until: number) => lengths.slice(0, until).reduce((all, length) => all + length, 0)
    const middle = (sum(index + 1) + lengths[index + 1]! / 2) / sum(lengths.length)
    window.scrollTo({ top: window.scrollY + top + (height - box.firstElementChild!.clientHeight) * middle, behavior: 'instant' })
  }

  return (
    <section ref={section} className={styles.crowd} aria-labelledby="crowd-title">
      <div className={styles.stage} aria-hidden="true">
        <canvas ref={canvas} className={styles.canvas} />
      </div>

      <div ref={track} className={styles.track} style={{ '--holds': round(holds(told.length).reduce((sum, length) => sum + length, 0)) } as CSSProperties}>
        <div className={styles.pin}>
          {/* The canvas sets data-on and data-was on the scenes, in step with its own clock. */}
          <div className={styles.opening} data-scene data-on>
            <h2 id="crowd-title">What happened when people took part</h2>
            <p className={styles.lead}>
              Every mark is one person from the {trials.length} human trials in our library. Its shape shows how the whole trial ended, not how that person
              did.
            </p>
            <p className={styles.number} data-box="number" style={{ '--em': round(widthOf(number) * 1.04) } as CSSProperties}>
              {number}
            </p>
          </div>
          {told.map((trial, index) => {
            const { centres, width, height } = huddle(trial.groups)
            const ring = trial.substance === 'cannabis' ? 0 : RING.gap * 2 + RING.stroke
            return (
              <article key={trial.id} className={styles.step} data-result={trial.result} data-place={PLACES[index]} data-scene>
                <div
                  className={styles.box}
                  data-box="step"
                  data-trial={trials.indexOf(trial)}
                  data-place={PLACES[index]}
                  style={{ '--widest': widest, '--h': round(ring > 0 ? Math.max(width, height) + ring : height) } as CSSProperties}
                >
                  <People trial={trial} told />
                  {trial.took.map((took, group) => (
                    <p key={took} data-alone={trial.took.length === 1 || undefined} style={{ '--x': trial.took.length > 1 ? round(centres[group]!) : 0 } as CSSProperties}>
                      {took}
                    </p>
                  ))}
                </div>
                <div className={styles.head}>
                  <h3>
                    {trial.people} people <span>{trial.topic}</span>
                  </h3>
                  <p className={styles.tags}>
                    <span className={styles.tag}>
                      <ResultMark result={trial.result} size={18} />
                      {resultLabel(trial)}
                    </span>{' '}
                    <span className={styles.substance}>
                      <SubstanceMark substance={trial.substance} />
                      {SUBSTANCE_LABEL[trial.substance]}
                    </span>
                  </p>
                </div>
                <div className={styles.body}>
                  <p className={styles.finding}>{trial.finding}</p>
                  <p>
                    <strong>Weak point:</strong> {trial.limit}
                  </p>
                  <Link href={`/research/${trial.id}`} onFocus={(event) => event.currentTarget.matches(':focus-visible') && show(index)}>
                    Open the study
                    {trial.ties && <small>, financial ties</small>}
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      </div>

      {/* All at once: a band for each result, all trials drawn to the same scale. */}
      <div className={styles.overview}>
        {GROUPS.map((result) => {
          const group = trials.filter((trial) => trial.result === result)
          const largest = group.toSorted((a, b) => b.people - a.people).slice(0, NAMED)
          return (
            <div key={result} className={styles.group} data-result={result}>
              <div>
                <h3>
                  <b>{group.length}</b> {RESULT_VERB[result][group.length === 1 ? 0 : 1]}
                </h3>
                <p className={styles.counts}>
                  {SUBSTANCES.map((substance) => ({ substance, count: group.filter((trial) => trial.substance === substance).length })).map(
                    ({ substance, count }) =>
                      count > 0 && (
                        <span key={substance}>
                          <SubstanceMark substance={substance} />
                          {SUBSTANCE_SHORT[substance]}: {count}
                        </span>
                      ),
                  )}
                </p>
              </div>
              <ul>
                {group.map((trial) => (
                  <li key={trial.id} style={{ '--w': round(huddle(trial.groups).width), '--h': round(huddle(trial.groups).height) } as CSSProperties}>
                    <Link href={`/research/${trial.id}`} aria-label={`${trial.topic}, ${trial.people} people${isTiny(trial) ? ', very small effect' : ''}`} title={trial.topic}>
                      <span className={styles.small} data-box="all" data-ring={trial.substance !== 'cannabis' || undefined}>
                        <People trial={trial} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className={styles.names}>
                <Link href={`/research?type=rct&tag=${result}`}>See these trials in the library</Link>
                {/* The links above have the same names. The one under the pointer or the focus takes the place of the largest. */}
                <p aria-hidden="true">
                  {group.map((trial) => (
                    <span key={trial.id} data-large={largest.includes(trial) || undefined} style={{ order: largest.indexOf(trial) }}>
                      <b>{trial.topic}</b>{' '}
                      <small>
                        ({trial.people.toLocaleString('en')} people{isTiny(trial) && ', very small effect'})
                      </small>
                    </span>
                  ))}
                </p>
              </div>
            </div>
          )
        })}
        <div className={styles.key}>
          <ul>
            {SUBSTANCES.map((substance) => (
              <li key={substance}>
                <SubstanceMark substance={substance} />
                {SUBSTANCE_LABEL[substance]}
              </li>
            ))}
          </ul>
          <p>Two crowds close together are two groups of one trial, and thin outlines took placebo. Effects can be good or bad. Tiny marks mean a very small one.</p>
        </div>
      </div>

      <div className={styles.topics}>
        <header>
          <h3>What do we know about…</h3>
          <p className={styles.all}>
            <Link href="/learn">New to this? Read the guides</Link> <Link href="/research">Browse all papers</Link>
          </p>
        </header>
        <div className={styles.areas}>
          {topics.map(({ area, pages }) => (
            <section key={area}>
              <h4>{area}</h4>
              <ul>
                {pages.map(({ href, name }) => (
                  <li key={href}>
                    <Link href={href}>{name}</Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  )
}
