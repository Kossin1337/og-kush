'use client'

import { animate, AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import SourceList from '@/components/SourceList'
import type { TimelineEra, TimelineEvent } from '@/lib/eras'
import { shortName } from '@/lib/genealogy'
import { clusterPoints, placeLabels, type Box, type MapPoint } from '@/lib/spread'
import type { SlimLineage } from './slim'
import { boxAround, fit, flight, flightTime, type Size, type View } from './camera'
import { CONFIDENCE_LABEL } from './confidence'
import map from './Map.module.scss'
import MapTag, { tagSize } from './MapTag'
import Route from './Route'
import styles from './Journey.module.scss'
import { useSize } from './useSize'
import { showSection, strainHref } from './useStrain'

interface Props {
  eras: TimelineEra[]
  lineage: SlimLineage
  /** Exact map position of every strain with a known place. */
  points: MapPoint[]
  /** Map position of every event with a known place, by event id. */
  places: MapPoint[]
  onSelect: (id: string) => void
  /** The page heading, laid over the first view of the map. */
  children: ReactNode
}

/** The part of the drawing that holds land. */
const WORLD: Box = { x: 68, y: 0, width: 845, height: 445 }
const FIRST_SIZE: Size = { width: 1440, height: 900 }
const WIDE = 768
const RAIL = 72

const panelEdge = (width: number) => Math.min(width * 0.46, 656)

/** The part of the stage the text does not cover. */
function openFrame({ width, height }: Size, opening: boolean): Box {
  if (width < WIDE) return { x: 24, y: 30, width: width - 48, height: height - 60 }
  if (opening) return { x: width * 0.25, y: height * 0.34, width: width * 0.73, height: height * 0.66 - RAIL - 16 }
  const left = panelEdge(width)
  return { x: left + 60, y: 190, width: width - left - 140, height: height - RAIL - 270 }
}

/** The date without its notes, short enough to set large: "1845 (some accounts say 1850s to 1860s)" becomes "1845". */
const headline = (label: string) => label.replace(/\s*\([^)]*\)/g, '').split(', ')[0] ?? label

/** "Isan, Thailand (pin: Nakhon Phanom)" becomes "Isan, Thailand". */
const placeName = (event: TimelineEvent) => event.place?.name.replace(/\s*\([^)]*\)/g, '') ?? null

/** Letters in the longest line once the date is broken over at most two lines. */
const longestLine = (text: string) => {
  if (text.length < 13) return text.length
  const words = text.split(' ')
  return Math.min(...words.map((_, i) => Math.max(words.slice(0, i).join(' ').length, words.slice(i).join(' ').length)))
}

const FIRST_VIEW = fit(WORLD, openFrame(FIRST_SIZE, true), 10)
/** Drawn by the server; from then on the effect below moves the map. */
const FIRST_TRANSFORM = `translate(${FIRST_VIEW.x} ${FIRST_VIEW.y}) scale(${FIRST_VIEW.k})`

const pinStyle = ({ x, y }: { x: number; y: number }) => ({ '--x': `${x}px`, '--y': `${y}px` }) as CSSProperties

export default function Journey({ eras, lineage, points, places, onSelect, children }: Props) {
  const [active, setActive] = useState(-1)
  const reduceMotion = useReducedMotion()
  const stage = useRef<HTMLDivElement>(null)
  const ground = useRef<SVGGElement>(null)
  const scene = useRef<SVGGElement>(null)
  const view = useRef<View | null>(null)
  const measured = useSize(stage)
  const size = measured ?? FIRST_SIZE

  const events = useMemo(() => eras.flatMap((era) => era.events.map((event) => ({ event, era }))), [eras])
  const pointOf = useMemo(() => new Map(points.map((point) => [point.id, point])), [points])
  const placeOf = useMemo(() => new Map(places.map((place) => [place.id, place])), [places])
  const nameOf = useMemo(() => new Map(lineage.nodes.map(({ id, name }) => [id, shortName(name)])), [lineage])
  /** The event that first names each strain: its pin and its parents' routes appear there. */
  const debut = useMemo(() => {
    const first = new Map<string, number>()
    events.forEach(({ event }, i) => event.strainIds.forEach((id) => first.has(id) || first.set(id, i)))
    return first
  }, [events])

  const current = events[active]
  const place = current && placeOf.get(current.event.id)
  const here = current?.event.strainIds.flatMap((id) => pointOf.get(id) ?? []) ?? []

  const routes = lineage.edges.flatMap((edge) => {
    const from = pointOf.get(edge.parent)
    const to = pointOf.get(edge.child)
    const index = debut.get(edge.child)
    if (!current || !from || !to || index === undefined || index > active || events[index]?.era !== current.era) return []
    return Math.hypot(from.x - to.x, from.y - to.y) < 1 ? [] : [{ edge, from, to, fresh: index === active }]
  })

  const focus = [...(place ? [place] : []), ...here, ...routes.filter(({ fresh }) => fresh).flatMap(({ from, to }) => [from, to])]
  const target = fit(boxAround(focus) ?? WORLD, openFrame(size, active < 0), focus.length ? size.height / 300 : 10)
  const targetKey = `${target.k},${target.x},${target.y}`

  // Fly the map there by hand: only two attributes change per frame, so React stays out of it.
  useEffect(() => {
    const apply = (next: View) => {
      view.current = next
      for (const layer of [ground, scene]) layer.current?.setAttribute('transform', `translate(${next.x} ${next.y}) scale(${next.k})`)
      stage.current?.style.setProperty('--inv', `${1 / next.k}`)
    }
    const [k = 1, x = 0, y = 0] = targetKey.split(',').map(Number)
    const to = { k, x, y }
    if (!view.current || !measured || reduceMotion) return apply(to)
    const { length, at } = flight(view.current, to, measured)
    const run = animate(0, 1, { duration: flightTime(length), ease: [0.45, 0, 0.2, 1], onUpdate: (t) => apply(at(t)) })
    return () => run.stop()
  }, [targetKey, measured, reduceMotion])

  // Signposts: the event's place, and the strains in it, grouped where pins touch.
  const tags = clusterPoints(
    [...(place ? [{ ...place, id: '' }] : []), ...here].map(({ id, x, y }) => ({ id, x: x * target.k + target.x, y: y * target.k + target.y })),
    26,
  ).map(({ key, ids, x, y }) => {
    const names = ids.filter(Boolean).map((id) => nameOf.get(id) ?? id)
    const title = ids.includes('') && current ? placeName(current.event) : null
    const lines = [...(title ? [title] : []), ...(names.length > 3 ? [...names.slice(0, 2), `and ${names.length - 2} more`] : names)]
    return { id: key, x, y, radius: 13, titled: title !== null, lines, ...tagSize(lines) }
  })
  tags.sort((a, b) => Number(b.titled) - Number(a.titled))
  const boxes = placeLabels(tags, { x: size.width < WIDE ? 4 : openFrame(size, false).x - 40, y: 8, width: size.width, height: size.height - 16 })

  const isHere = new Set(here.map(({ id }) => id))
  let index = -1

  return (
    <section className={styles.journey} aria-label="Strain history by era">
      <motion.div className={styles.opening} onViewportEnter={() => setActive(-1)} viewport={{ margin: '-60% 0px -39% 0px' }}>
        {children}
      </motion.div>

      <div className={styles.stage} ref={stage} style={{ '--inv': 1 / FIRST_VIEW.k } as CSSProperties} aria-hidden="true">
        <div className={styles.ink}>
          <svg viewBox={`0 0 ${size.width} ${size.height}`}>
            <g ref={ground} transform={FIRST_TRANSFORM}>
              <use href="/history/land.svg#land" />
              <use href="/history/land.svg#grid" className={styles.grid} />
            </g>
          </svg>
          <AnimatePresence initial={false}>
            {current && (
              <motion.p
                key={headline(current.event.yearLabel)}
                className={styles.when}
                style={{ '--letters': Math.max(6, longestLine(headline(current.event.yearLabel))) } as CSSProperties}
                initial={reduceMotion ? false : { opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -40 }}
                transition={{ duration: 0.35 }}
              >
                {headline(current.event.yearLabel)}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
        <svg viewBox={`0 0 ${size.width} ${size.height}`}>
          <g ref={scene} transform={FIRST_TRANSFORM}>
            <AnimatePresence>
              {routes.map(({ edge, from, to, fresh }) => (
                <motion.g key={`${edge.parent}>${edge.child}`} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                  <Route from={from} to={to} confidence={edge.confidence} faint={!fresh} delay={reduceMotion || !fresh ? null : 0.55} />
                </motion.g>
              ))}
            </AnimatePresence>
            {points.map((point) => {
              const known = active < 0 || (debut.get(point.id) ?? Infinity) <= active
              return (
                <g key={point.id} className={map.anchor} style={pinStyle(point)}>
                  <circle className={styles.pin} data-state={isHere.has(point.id) ? 'here' : known ? 'known' : 'later'} r={5} />
                </g>
              )
            })}
            {place && (
              <g key={current?.event.id} className={map.anchor} style={pinStyle(place)}>
                <circle className={styles.ring} r={11} />
                <circle className={styles.spot} r={4} />
              </g>
            )}
            {tags.map(({ id, x, y, lines, titled }) => {
              const box = boxes.get(id)
              return (
                box && (
                  <motion.g
                    key={`${active}-${id}`}
                    initial={reduceMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3, delay: 0.7 }}
                  >
                    <g className={map.anchor} style={pinStyle({ x: (x - target.x) / target.k, y: (y - target.y) / target.k })}>
                      <MapTag lines={lines} titled={titled} box={{ ...box, x: box.x - x, y: box.y - y }} />
                    </g>
                  </motion.g>
                )
              )
            })}
          </g>
        </svg>
        <p className={styles.key} data-on={routes.length > 0 || undefined}>
          Lines run from parent to offspring. Dashed: disputed.
        </p>
      </div>

      <div className={styles.eras}>
        {eras.map((era) => (
          <section key={era.id} id={era.id} className={styles.era} aria-labelledby={`${era.id}-title`}>
            <h2 id={`${era.id}-title`} className={styles.title}>
              {era.name}
            </h2>
            <ol className={styles.events}>
              {era.events.map((event) => {
                const mine = ++index
                return (
                  <motion.li
                    key={event.id}
                    data-active={mine === active || undefined}
                    data-passed={mine <= active || undefined}
                    onViewportEnter={() => setActive(mine)}
                    viewport={{ margin: '-60% 0px -39% 0px' }}
                  >
                    <p className={styles.date}>{event.yearLabel}</p>
                    <h3>{event.title}</h3>
                    <p>{event.text}</p>
                    {event.place && <p className={styles.place}>{event.place.name}</p>}
                    {event.strainIds.length > 0 && (
                      <ul className={styles.strains} aria-label="Strains in this event">
                        {event.strainIds.map((id) => (
                          <li key={id}>
                            <a
                              href={strainHref(id)}
                              onClick={(click) => {
                                if (click.metaKey || click.ctrlKey || click.shiftKey) return
                                click.preventDefault()
                                onSelect(id)
                                showSection('atlas')
                              }}
                            >
                              {nameOf.get(id) ?? id}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                    <details className={styles.sources}>
                      <summary>
                        {CONFIDENCE_LABEL[event.confidence]}, {event.sources.length} {event.sources.length === 1 ? 'source' : 'sources'}
                      </summary>
                      <SourceList sources={event.sources} />
                    </details>
                  </motion.li>
                )
              })}
            </ol>
          </section>
        ))}
      </div>

      <nav className={styles.rail} aria-label="Eras">
        <ol>
          {eras.map((era) => {
            const first = events.findIndex((item) => item.era === era)
            const done = Math.min(1, Math.max(0, (active - first + 1) / era.events.length))
            return (
              // Before the first era the strip already names it, as the one to come.
              <li key={era.id} data-active={(current?.era ?? eras[0]) === era || undefined}>
                <i style={{ transform: `scaleX(${done})` }} />
                <a href={`#${era.id}`} aria-current={current?.era === era ? 'step' : undefined}>
                  <span>{era.name}</span>
                </a>
              </li>
            )
          })}
        </ol>
      </nav>
    </section>
  )
}
