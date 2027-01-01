'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { type CSSProperties, useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { subscribeWebgl, useInView, useReducedMotion, webglAvailable } from '@/components/three/hooks'
import { subscript } from '@/lib/moleculeGeometry'
import { type Origin, originOf, type PathMolecule, type PathSource, type PathStep } from '@/lib/pathway'
import type { Room } from './BuildScene'
import styles from './BuildStory.module.scss'
import { HYDROGEN, PIECE } from './colors'

const BuildScene = dynamic(() => import('./BuildScene'), { ssr: false })

interface Props {
  steps: PathStep[]
  molecules: PathMolecule[]
  sources: Record<string, PathSource>
}

const CHAPTERS: Record<PathStep['chapter'], string> = { ten: 'Ten carbons', fifteen: 'Fifteen carbons', cannabinoids: 'THC and CBD' }
const LEGEND: { origin: Origin; name: string }[] = [
  { origin: 'second', name: 'First five carbons' },
  { origin: 'first', name: 'Second five' },
  { origin: 'third', name: 'Third five' },
  { origin: 'core', name: 'Olivetolic acid' },
  { origin: 'handle', name: 'Handle' },
  { origin: 'oxygen', name: 'Oxygen' },
]
/** The picture rests for a while on every step, and moves while the next words come in. */
const REST = 0.3

/** On upright windows the words stand under the picture, and the title has the first screen. The styles ask the same. */
const isUpright = (width: number, height: number) => width <= height
/** Where the words of a step rest, measured from their lower edge in heights of the window. */
const FOOT = 0.56

const placeOf = (article: HTMLElement) => {
  const { bottom, height } = article.getBoundingClientRect()
  const foot = FOOT * window.innerHeight
  return bottom - (isUpright(window.innerWidth, window.innerHeight) ? foot : Math.min(foot, height / 2))
}

/** The plant's own construction kit. Ordinary words down the page, and behind them the atoms that follow the scroll. */
export default function BuildStory({ steps, molecules, sources }: Props) {
  const root = useRef<HTMLElement>(null)
  const progress = useRef(0)
  const intro = useRef(1)
  const ask = useRef(() => {})
  const heading = useRef<HTMLElement>(null)
  const labels = useRef<(HTMLElement | null)[]>([])
  const visible = useInView(root)
  const still = useReducedMotion()
  const supported = useSyncExternalStore(subscribeWebgl, webglAvailable, () => false)
  const [active, setActive] = useState(0)
  const [titled, setTitled] = useState(true)
  const [ready, setReady] = useState(false)
  const onReady = useCallback(() => setReady(true), [])

  useEffect(() => {
    const articles = [...root.current!.querySelectorAll<HTMLElement>('[data-step]')]
    const follow = () => {
      const middle = window.innerHeight / 2
      const places = articles.map(placeOf)
      // While the title leaves, the molecules move up into the room it had.
      const upright = isUpright(window.innerWidth, window.innerHeight)
      intro.current = upright ? Math.min(1, Math.max(0, (places[0]! - middle) / middle)) : 0
      setTitled(intro.current > 0.5)
      // Words that have been read fade before they climb into the picture.
      articles.forEach((article, i) => article.style.setProperty('--seen', upright ? String(1 - Math.min(1, Math.max(0, (middle - places[i]!) / window.innerHeight - 0.02) / 0.12)) : ''))
      const next = places.findIndex((place) => place > middle)
      const index = next < 0 ? places.length - 1 : Math.max(0, next - 1)
      const way = next <= 0 ? 0 : (middle - places[index]!) / (places[next]! - places[index]!)
      const part = Math.min(1, Math.max(0, (way - REST) / (1 - 2 * REST)))
      progress.current = index + part
      setActive(Math.round(index + part))
      ask.current()
    }
    follow()
    window.addEventListener('scroll', follow, { passive: true })
    window.addEventListener('resize', follow)
    return () => {
      window.removeEventListener('scroll', follow)
      window.removeEventListener('resize', follow)
    }
  }, [])

  const goTo = (index: number) => {
    const article = root.current?.querySelectorAll<HTMLElement>('[data-step]')[index]
    if (!article) return
    window.scrollTo({ top: placeOf(article) + window.scrollY - window.innerHeight / 2, behavior: still ? 'instant' : 'smooth' })
  }

  const room = useCallback((width: number, height: number): Room => {
    if (!isUpright(width, height)) return { left: 0.43, right: 0.965, top: (height < 540 ? 60 : 100) / height, bottom: 1 - (height < 540 ? 128 : width < 1088 ? 150 : 185) / height }
    const between = (under: number, rest: number) => rest + (under - rest) * intro.current
    const free = ((heading.current?.offsetTop ?? 0) + (heading.current?.offsetHeight ?? 0)) / height
    return { left: 0.07, right: 0.93, top: between(free + 0.03, 92 / height), bottom: between(1 - 120 / height, 1 - (width < 600 ? 372 : 340) / height) }
  }, [])

  const { chapter, parts } = steps[active]!
  const origins = new Set(parts.flatMap(({ molecule }) => molecules.find(({ id }) => id === molecule)!.atoms.map(({ key, element }) => originOf(key, element))))
  const order = Object.keys(CHAPTERS)
  return (
    <section ref={root} className={styles.story} data-night="" data-chapter={chapter} data-ready={ready || undefined} data-titled={titled || undefined} aria-label="How the plant builds its compounds">
      <div className={styles.stage}>
        {supported ? (
          <BuildScene className={styles.scene} steps={steps} molecules={molecules} progressRef={progress} introRef={intro} room={room} still={still} visible={visible} labelsRef={labels} onReady={onReady} askRef={ask} />
        ) : null}
        {/* eslint-disable-next-line @next/next/no-img-element -- a drawing of the same scene, for before and instead of it */}
        <img className={styles.still} src={`/chemistry/${steps[active]!.id}.webp`} alt="" />
        <div className={styles.labels} aria-hidden>
          {[0, 1].map((i) => (
            <span
              key={i}
              ref={(element) => {
                labels.current[i] = element
              }}
            >
              {parts[i] && (
                <>
                  {parts[i].name} <small>{subscript(molecules.find(({ id }) => id === parts[i]!.molecule)!.formula)}</small>
                </>
              )}
            </span>
          ))}
        </div>
        <ul className={styles.legend} aria-label="Colours of the atoms">
          {LEGEND.filter(({ origin }) => origins.has(origin)).map(({ origin, name }) => (
            <li key={name} style={{ '--dot': PIECE[origin] } as CSSProperties}>
              {name}
            </li>
          ))}
          <li style={{ '--dot': HYDROGEN } as CSSProperties}>Hydrogen</li>
        </ul>
        <nav className={styles.steps} aria-label="Steps">
          {order.map((id) => (
            <div key={id} data-on={id === chapter || undefined}>
              <button type="button" onClick={() => goTo(steps.findIndex((one) => one.chapter === id))}>
                {CHAPTERS[id as PathStep['chapter']]}
              </button>
              <span>
                {steps.map((one, index) =>
                  one.chapter === id ? <button key={one.id} type="button" aria-label={one.title} aria-current={index === active || undefined} onClick={() => goTo(index)} /> : null,
                )}
              </span>
            </div>
          ))}
        </nav>
      </div>

      {steps.map(({ id, title, text, terpene, sources: cited, parts: shown }, index) => (
        <article key={id} id={id} data-step="" data-active={index === active || undefined}>
          {index === 0 && (
            <header ref={heading}>
              <h1>One kit, every smell</h1>
              <p>Scroll, and watch the plant build its terpenes, then THC and CBD, out of the same few atoms.</p>
            </header>
          )}
          <div className={styles.words}>
            <h2 data-long={title.length > 14 || undefined}>{title}</h2>
            <p>{text}</p>
            <p className={styles.hidden}>In the picture: {shown.map(({ name, molecule }) => `${name}, ${molecules.find((one) => one.id === molecule)!.formula}`).join(' and ')}.</p>
            <p className={styles.proof}>
              {terpene && <Link href={`/terpenes/${terpene}`}>What was studied</Link>}
              {cited.map((source) => (
                <a key={source} href={sources[source]!.url} title={sources[source]!.title}>
                  {cited.length > 1 ? `Paper on ${sources[source]!.about}, ${sources[source]!.year}` : `How we know: paper, ${sources[source]!.year}`}
                </a>
              ))}
            </p>
          </div>
        </article>
      ))}
    </section>
  )
}
