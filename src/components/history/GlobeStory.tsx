'use client'

import Link from 'next/link'
import { type CSSProperties, type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import type { TimelineEra } from '@/lib/eras'
import type { Confidence } from '@/lib/types'
import Bloom from './Bloom'
import { CONFIDENCE_LABEL } from './confidence'
import type { Cross, GlobeData } from './globe/data'
import { landing, SCREENS } from './globe/conductor'
import type { EventPin } from './globe/run'
import styles from './GlobeStory.module.scss'
import { type CrossScene, ERA_START, ERA_YEARS, type EraScene, LIGHTS, REGION, SCENES } from './story'
import StorySheet, { type Sheet } from './StorySheet'
import { strainHref } from './strainHref'
import { useStill } from './useStill'

interface Props {
  eras: TimelineEra[]
  globe: GlobeData
  crosses: Record<string, Cross>
  /** What stands on the opening scene. */
  children: ReactNode
}

/** The date without its notes: "1845 (some accounts say 1850s to 1860s)" becomes "1845". */
const headline = (label: string) => label.replace(/\s*\([^)]*\)/g, '').split(', ')[0] ?? label
const withoutNote = (place: string) => place.replace(/\s*\([^)]*\)/g, '')
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
const WEAKEST: Confidence[] = ['disputed', 'widely-reported', 'documented']
const weakest = ({ parents }: Cross) => WEAKEST.find((one) => parents.some(({ confidence }) => confidence === one))!

const keyOf = (index: number) => {
  const scene = SCENES[index]!
  return scene.kind === 'cross' ? scene.child : scene.kind === 'era' ? scene.era : 'opening'
}
const lightStyle = (name: keyof typeof LIGHTS) => {
  const { sky, sun, sea } = LIGHTS[name]
  return { '--sky': `radial-gradient(farthest-corner at ${sun[0] * 100}% ${sun[1] * 100}%, ${sky[0]}, ${sky[1]} 42%, ${sky[2]})`, '--sea': sea[1] } as CSSProperties
}

/**
 * The history as one journey around the planet: seven eras, each in its own light, and the crossings that came out of
 * them. All of it is ordinary text on the page. The planet behind it is drawn by `runStory`.
 */
export default function GlobeStory({ eras, globe, crosses, children }: Props) {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const pointed = useRef<string | null>(null)
  const ask = useRef(() => {})
  const aim = useRef((_: number) => {})
  const still = useStill()
  const [scene, setScene] = useState(0)
  const [ready, setReady] = useState(false)
  const [sheet, setSheet] = useState<Sheet | null>(null)

  const pins = useMemo(
    () =>
      Object.fromEntries(
        eras.flatMap(({ events }) =>
          events.map(({ id, yearLabel, place }): [string, EventPin] => {
            if (id === REGION.event) return [id, { id, label: REGION.name, lon: REGION.lon, lat: REGION.lat }]
            return [id, { id, label: headline(yearLabel), ...(place?.lat != null && place.lon != null && { lon: place.lon, lat: place.lat }) }]
          }),
        ),
      ),
    [eras],
  )

  useEffect(() => {
    let stop = () => {}
    let gone = false
    import('./globe/run').then(({ runStory }) => {
      if (gone || !root.current || !stage.current || !canvas.current) return
      const scenes = [...stage.current.querySelectorAll<HTMLElement>('[data-scene]')]
      const run = runStory({ root: root.current, stage: stage.current, canvas: canvas.current, scenes, globe, crosses, pins, still, pointed: () => pointed.current, onScene: setScene })
      stop = run.stop
      ask.current = run.ask
      aim.current = run.aim
      setReady(true)
    })
    return () => {
      gone = true
      stop()
    }
  }, [globe, crosses, pins, still])

  const goTo = (index: number, behavior: ScrollBehavior = still ? 'instant' : 'smooth') => {
    const [story, window_] = [root.current, stage.current]
    if (!story || !window_) return
    const top = story.getBoundingClientRect().top + window.scrollY
    const length = story.offsetHeight - window_.offsetHeight
    if (index < SCENES.length) aim.current(index)
    window.scrollTo({ top: index >= SCENES.length ? top + story.offsetHeight : top + (length * landing(index)) / SCREENS, behavior })
  }
  const point = (id: string | null) => {
    pointed.current = id
    ask.current()
  }

  const eraNow = eras.findIndex(({ id }) => id === (SCENES[scene] as EraScene).era)
  const eraWords = ({ era: id, events }: EraScene) => {
    const era = eras.find((one) => one.id === id)!
    return (
      <>
        <header>
          <h2>{era.name}</h2>
          <p>{ERA_YEARS[id]}</p>
        </header>
        <div className={styles.told}>
          <ul>
            {events.map((event) => {
              const { title, yearLabel } = era.events.find((one) => one.id === event)!
              return (
                <li key={event}>
                  <button
                    type="button"
                    onClick={() => setSheet({ kind: 'era', era, event })}
                    onPointerEnter={() => point(event)}
                    onPointerLeave={() => point(null)}
                    onFocus={() => point(event)}
                    onBlur={() => point(null)}
                  >
                    <span>{headline(yearLabel)}</span> {title}
                  </button>
                </li>
              )
            })}
          </ul>
          <button type="button" className={styles.more} onClick={() => setSheet({ kind: 'era', era, event: null })}>
            {era.events.length > events.length ? `All ${era.events.length} events, with sources` : 'The whole stories, with sources'}
          </button>
          <a className={`${styles.more} ${styles.plainly}`} href={`/history/text#${id}-title`}>
            The whole stories, with sources
          </a>
        </div>
      </>
    )
  }
  const crossWords = ({ child, text }: CrossScene) => {
    const cross = crosses[child]!
    const sure = weakest(cross)
    return (
      <>
        <h3>{cross.name}</h3>
        <div className={styles.about}>
          {cross.lead && <Bloom strain={{ id: cross.id, name: cross.name, lead: cross.lead }} width="full" className={styles.portrait} />}
          <p className={styles.when}>
            {capital(withoutNote(cross.when))}, {withoutNote(cross.where).split(', ').slice(-3, -1).join(', ') || cross.where}
          </p>
          <ul className={styles.parents} aria-label="Parents">
            {cross.parents.map(({ id, name, lead, confidence }) => (
              <li key={id}>
                <Link href={strainHref(id, 'family')} data-unsure={confidence === 'disputed' || undefined}>
                  <Bloom strain={{ id, name, lead }} width={64} /> {name}
                  {confidence === 'disputed' && <span className={styles.spoken}> (disputed)</span>}
                </Link>
              </li>
            ))}
          </ul>
          <p>
            <b>{CONFIDENCE_LABEL[sure]}.</b> {text}
          </p>
          <p className={styles.actions}>
            <button type="button" onClick={() => setSheet({ kind: 'cross', cross })}>
              How we know
            </button>
            <a className={styles.plainly} href={`/history/text#${child}`}>
              How we know
            </a>
            <Link href={strainHref(child, 'family')}>Its family</Link>
          </p>
        </div>
      </>
    )
  }

  return (
    <>
      <section ref={root} className={styles.story} data-ready={ready || undefined} style={{ '--screens': SCREENS } as CSSProperties} aria-label="The story, era by era">
        {eras.map(({ id }) => (
          <span key={id} id={id} className={styles.mark} style={{ '--at': landing(SCENES.findIndex((one) => one.kind === 'era' && one.era === id)) } as CSSProperties} />
        ))}
        <div ref={stage} className={styles.stage} style={lightStyle(SCENES[scene]!.light)}>
          <canvas ref={canvas} aria-hidden="true" />
          <ol
            className={styles.scenes}
            onFocus={({ target }) => {
              const index = Number(target.closest('[data-index]')?.getAttribute('data-index'))
              if (index !== scene) goTo(index, 'instant')
            }}
          >
            {SCENES.map((one, index) => (
              <li
                key={keyOf(index)}
                data-scene={keyOf(index)}
                data-index={index}
                data-kind={one.kind}
                data-words={one.tall.words}
                data-dark={LIGHTS[one.light].dark || undefined}
                data-on={index === scene || undefined}
                style={lightStyle(one.light)}
              >
                <div className={styles.words}>{one.kind === 'opening' ? children : one.kind === 'era' ? eraWords(one) : crossWords(one)}</div>
              </li>
            ))}
          </ol>
          <nav className={styles.time} aria-label="Eras" data-on={scene > 0 || undefined}>
            <button type="button" onClick={() => goTo(scene - 1)} aria-label="Back one scene" disabled={scene === 0}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m6 15 6-6 6 6" />
              </svg>
            </button>
            <ol>
              {eras.map(({ id, name }, index) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    aria-current={index === eraNow ? 'true' : undefined}
                    data-past={index < eraNow || undefined}
                    title={name}
                    aria-label={`${name}, ${ERA_START[id]}`}
                    onClick={(event) => {
                      event.preventDefault()
                      window.history.replaceState(window.history.state, '', `#${id}`)
                      goTo(SCENES.findIndex((one) => one.kind === 'era' && one.era === id))
                    }}
                  >
                    <span>{ERA_START[id]}</span>
                  </a>
                </li>
              ))}
            </ol>
            <button type="button" onClick={() => goTo(scene + 1)} aria-label="Next scene">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
          </nav>
        </div>
      </section>
      <StorySheet sheet={sheet} onClose={() => setSheet(null)} />
    </>
  )
}
