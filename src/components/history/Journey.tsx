'use client'

import { animate, AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react'
import SourceList from '@/components/SourceList'
import type { TimelineEra, TimelineEvent } from '@/lib/eras'
import { shortName } from '@/lib/genealogy'
import { growSprouts, textWidth, type Box, type MapPoint, type Sprout } from '@/lib/spread'
import { terpeneColor } from '@/lib/terpeneColors'
import Bloom, { bloomSrc } from './Bloom'
import { boxAround, fit, flight, flightTime, type Size, type View } from './camera'
import Checked from './Checked'
import { CONFIDENCE_LABEL } from './confidence'
import { EVENTS } from './Meaning'
import { ERA_YEARS, KEY_EVENTS, REGION_EVENT } from './story'
import styles from './Journey.module.scss'
import map from './Map.module.scss'
import MapTag, { tagSize } from './MapTag'
import Route from './Route'
import type { SlimLineage } from './slim'
import { useSize } from './useSize'
import { strainHref } from './strainHref'
import { useStill } from './useStill'

interface Props {
  eras: TimelineEra[]
  lineage: SlimLineage
  /** Exact map position of every strain with a known place. */
  points: MapPoint[]
  /** Map position of every event with a known place, by event id. */
  places: MapPoint[]
  /** The area of the event that is set in a region and not in a town. */
  region: Box
  /** The page heading, laid over the first view of the map. */
  children: ReactNode
}

/** Where the reader is: at the title of an era, or at one of its events. */
interface Step {
  era: TimelineEra
  number: number
  event: TimelineEvent | null
}

/** The part of the drawing that holds land. */
const WORLD: Box = { x: 68, y: 0, width: 845, height: 445 }
const FIRST_SIZE: Size = { width: 1440, height: 900 }
/** When the text stands beside the map. Same rule as in the stylesheet. */
const WIDE = '(min-width: 68rem), (min-width: 48rem) and (orientation: landscape)'

const onWide = (changed: () => void) => {
  const media = window.matchMedia(WIDE)
  media.addEventListener('change', changed)
  return () => media.removeEventListener('change', changed)
}
/** Kept free at the right edge for the era rail. */
const RAIL = 76
const NAME_SIZE = 14.5

const cardEdge = (width: number) => Math.min(width * 0.44, 640)

type Scene = 'opening' | 'era' | 'event'

/** The part of the stage the text does not cover. */
function openFrame({ width, height }: Size, scene: Scene, narrow: boolean): Box {
  if (narrow) return { x: 26, y: scene === 'opening' ? 20 : 48, width: width - 52, height: height - (scene === 'opening' ? 40 : 84) }
  if (scene === 'opening') return { x: width * 0.08, y: height * 0.31, width: width * 0.92, height: height * 0.73 }
  if (scene === 'era') return { x: width * 0.34, y: height * 0.1, width: width * 0.66 - RAIL - 30, height: height * 0.72 }
  const left = cardEdge(width)
  return { x: left + 70, y: height * 0.27, width: width - left - 140 - RAIL, height: height * 0.73 - 130 }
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

const FIRST_VIEW = fit(WORLD, openFrame(FIRST_SIZE, 'opening', false), 10)
/** Drawn by the server; from then on the effect below moves the map. */
const FIRST_TRANSFORM = `translate(${FIRST_VIEW.x} ${FIRST_VIEW.y}) scale(${FIRST_VIEW.k})`

const pinStyle = ({ x, y }: { x: number; y: number }) => ({ '--x': `${x}px`, '--y': `${y}px` }) as CSSProperties

/** A step becomes current when its top passes this part of the window's height, a little under the middle. */
const READING_LINE = 0.6

export default function Journey({ eras, lineage, points, places, region, children }: Props) {
  const [active, setActive] = useState(-1)
  const reduceMotion = useStill()
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const ground = useRef<SVGGElement>(null)
  const scene = useRef<SVGGElement>(null)
  const view = useRef<View | null>(null)
  const measured = useSize(stage)
  const size = measured ?? FIRST_SIZE
  const narrow = !useSyncExternalStore(onWide, () => window.matchMedia(WIDE).matches, () => true)
  const phone = size.width < 768

  // The lamp goes out as the reader leaves the title, and the routes are what still glows.
  const { scrollY } = useScroll()
  const lamp = useTransform(scrollY, [0, FIRST_SIZE.height * 0.75], [1, 0])

  /** Each era with the events told in full, and the others that wait behind its "more" control. */
  const chapters = useMemo(
    () => eras.map((era) => ({ era, told: era.events.filter(({ id }) => KEY_EVENTS.has(id)), more: era.events.filter(({ id }) => !KEY_EVENTS.has(id)) })),
    [eras],
  )
  // In the order of the page.
  const steps = useMemo<Step[]>(
    () => chapters.flatMap(({ era, told, more }, i) => [{ era, number: i + 1, event: null }, ...[...told, ...more].map((event) => ({ era, number: i + 1, event }))]),
    [chapters],
  )
  // The last step above the reading line. Read from the page itself, so jumps by link or keyboard never miss one.
  useEffect(() => {
    const page = root.current
    const marks = [...(page?.querySelectorAll('[data-step]') ?? [])]
    let frame = 0
    const read = () => {
      frame = 0
      const line = window.innerHeight * READING_LINE
      setActive(marks.findLastIndex((mark) => !mark.closest('details:not([open])') && mark.getBoundingClientRect().top <= line))
    }
    const follow = () => {
      frame ||= requestAnimationFrame(read)
    }
    follow()
    window.addEventListener('scroll', follow, { passive: true })
    window.addEventListener('resize', follow)
    // Opening an era's other events moves the page without a scroll. This event does not bubble.
    page?.addEventListener('toggle', follow, { capture: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', follow)
      window.removeEventListener('resize', follow)
      page?.removeEventListener('toggle', follow, { capture: true })
    }
  }, [steps])

  const nodeOf = useMemo(() => new Map(lineage.nodes.map((node) => [node.id, node])), [lineage])
  const pointOf = useMemo(() => new Map(points.map((point) => [point.id, point])), [points])
  const placeOf = useMemo(() => new Map(places.map((place) => [place.id, place])), [places])
  const nameOf = (id: string) => shortName(nodeOf.get(id)?.name ?? id)

  /** The step that first names each strain: its parents' routes are drawn there. */
  const debut = useMemo(() => {
    const first = new Map<string, number>()
    const note = (told: boolean) =>
      steps.forEach(({ event }, i) => event && KEY_EVENTS.has(event.id) === told && event.strainIds.forEach((id) => first.has(id) || first.set(id, i)))
    // The events everyone sees come first, so no route is lost to one that is folded away.
    note(true)
    note(false)
    return first
  }, [steps])
  /** The first era each strain belongs to. Undated strains only show before the journey starts. */
  const eraIndex = useMemo(() => new Map(lineage.nodes.map(({ id, eras: own }) => [id, eras.findIndex((era) => era.id === own[0])])), [lineage, eras])
  const crossings = useMemo(
    () =>
      lineage.edges.flatMap((edge) => {
        const from = pointOf.get(edge.parent)
        const to = pointOf.get(edge.child)
        return from && to && Math.hypot(from.x - to.x, from.y - to.y) > 1 ? [{ edge, key: `${edge.parent}>${edge.child}`, from, to }] : []
      }),
    [lineage, pointOf],
  )

  const step = steps[active]
  const event = step?.event ?? null
  const sceneName: Scene = !step ? 'opening' : event ? 'event' : 'era'
  const place = event && placeOf.get(event.id)
  const here = event?.strainIds.flatMap((id) => pointOf.get(id) ?? []) ?? []

  const isKnown = (id: string) => {
    if (!step) return true
    const era = eraIndex.get(id) ?? -1
    return era >= 0 && era < step.number
  }
  const web = crossings.filter(({ edge }) => isKnown(edge.child))
  // At an event, the crosses behind the strains it names for the first time. At a title, all crosses of that era.
  const isLead = ({ edge }: (typeof crossings)[number]) =>
    event ? debut.get(edge.child) === active : step !== undefined && eraIndex.get(edge.child) === step.number - 1
  const routes = crossings.filter(isLead)

  const eraPlaces = step && !event ? step.era.events.flatMap(({ id }) => placeOf.get(id) ?? []) : []
  const inRegion = event?.id === REGION_EVENT.event
  const regionEnds = inRegion ? [region, { x: region.x + region.width, y: region.y + region.height }] : []
  const focus = [...regionEnds, ...(place ? [place] : []), ...here, ...eraPlaces, ...routes.flatMap(({ from, to }) => [from, to])]
  const open = openFrame(size, sceneName, narrow)
  // An era keeps its continent in view; an event goes closer.
  const closest = event ? size.height / (narrow ? 130 : 260) : fit(WORLD, open, 10).k * 1.8
  const target = fit(boxAround(focus) ?? WORLD, open, closest)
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

  // What grows on the map at an event: the strains it names, their parents a size smaller, and the name of the place.
  const behind = event ? [...new Set(routes.map(({ edge }) => edge.parent))].filter((id) => !event.strainIds.includes(id)) : []
  // A small map has room for about four.
  const parentIds = (phone || (!narrow && size.width < 1088)) && here.length + behind.length > 4 ? [] : behind
  const onScreen = ({ x, y }: MapPoint) => ({ x: x * target.k + target.x, y: y * target.k + target.y })
  const sizes = phone ? { main: 60, parent: 44 } : size.width < 1088 ? { main: here.length > 3 ? 62 : 80, parent: 54 } : { main: here.length < 3 ? 132 : 104, parent: 72 }
  const plant = (id: string, main: boolean) => {
    const point = pointOf.get(id)
    if (!point) return []
    const lead = nodeOf.get(id)?.lead ?? null
    const art = lead ? sizes[main ? 'main' : 'parent'] : 0
    const label = nameOf(id)
    return [{ id, lead, art, label, main, ...onScreen(point), width: Math.max(art, textWidth(label, NAME_SIZE) + (art ? 4 : 24)), height: art ? art + 20 : 27 }]
  }
  const plants = [...here.flatMap(({ id }) => plant(id, true)), ...parentIds.flatMap((id) => plant(id, false))]
  const placeLines = inRegion ? [REGION_EVENT.label] : event && place ? [placeName(event) ?? ''] : []
  const signAt = inRegion ? { id: '', x: region.x + region.width / 2, y: region.y + region.height / 2 } : place
  const sign = signAt && { ...tagSize(placeLines), ...onScreen(signAt) }
  const sprouts: Sprout[] = [
    ...plants.map(({ id, x, y, width, height }) => ({ id, x, y, width, height })),
    ...(sign ? [{ id: '', ...sign, below: true }] : []),
  ]
  // The date lies over the top of the map, on one line or two.
  const dateText = event ? headline(event.yearLabel) : ''
  const twoLines = longestLine(dateText) < dateText.length
  const dateSize = Math.min(60, Math.max(40, size.width * 0.06))
  const dateRoom = narrow ? dateSize * (twoLines ? 1.84 : 0.92) + 21 : size.height * (twoLines ? 0.33 : 0.23)
  const grown = growSprouts(sprouts, {
    x: narrow ? 6 : cardEdge(size.width) + 24,
    y: dateRoom,
    width: narrow ? size.width - 12 : size.width - cardEdge(size.width) - 24 - RAIL,
    height: size.height - dateRoom - (narrow ? 20 : 84),
  })
  const toMap = ({ x, y }: { x: number; y: number }) => ({ x: (x - target.x) / target.k, y: (y - target.y) / target.k })

  const isHere = new Set(here.map(({ id }) => id))
  /** How far the reader is through an era, from 0 to 1. Events that are folded away do not count. */
  const doneOf = (i: number) => {
    const { era, told } = chapters[i]!
    const first = steps.findIndex((item) => item.era === era)
    return Math.min(1, Math.max(0, (active - first + 1) / (told.length + 1)))
  }

  const card = (item: TimelineEvent) => (
    <li key={item.id} data-step>
      <p className={styles.date}>{item.yearLabel}</p>
      <h3>{item.title}</h3>
      <p>{item.text}</p>
      {item.place && <p className={styles.place}>{item.place.name}</p>}
      {item.id === REGION_EVENT.event && <p className={styles.place}>The map shades the whole region, because we have no exact place.</p>}
      {item.strainIds.length > 0 && (
        <ul className={styles.strains} aria-label="Strains in this event">
          {item.strainIds.map((id) => {
            const node = nodeOf.get(id)
            return (
              <li key={id} data-bloom={node?.lead ? '' : undefined}>
                <Link href={strainHref(id)} prefetch={false}>
                  {node?.lead && <Bloom strain={node} width={128} />}
                  <span>{nameOf(id)}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
      <details className={styles.sources}>
        <summary>
          {CONFIDENCE_LABEL[item.confidence]}, {item.sources.length} {item.sources.length === 1 ? 'source' : 'sources'} <Checked sources={item.sources} />
        </summary>
        <p>{EVENTS[item.confidence]}</p>
        <SourceList sources={item.sources} />
      </details>
    </li>
  )

  return (
    <section ref={root} className={styles.journey} aria-label="Strain history by era">
      <div className={styles.opening}>{children}</div>

      <div className={styles.stage} ref={stage} data-scene={sceneName} style={{ '--inv': 1 / FIRST_VIEW.k } as CSSProperties} aria-hidden="true">
        <svg viewBox={`0 0 ${size.width} ${size.height}`}>
          <g ref={ground} transform={FIRST_TRANSFORM}>
            <use href="/history/land.svg#grid" className={styles.grid} />
            <use href="/history/land.svg#land" className={styles.land} />
            <use href={`/history/land.svg#${REGION_EVENT.shape}`} className={styles.region} data-on={inRegion || undefined} />
          </g>
        </svg>
        <div className={styles.glow} />
        <motion.div className={styles.lamp} data-off={(reduceMotion && active >= 0) || undefined} style={{ opacity: lamp }} />
        <svg viewBox={`0 0 ${size.width} ${size.height}`}>
          <g ref={scene} transform={FIRST_TRANSFORM}>
            <g className={styles.net} data-quiet={event !== null || undefined}>
              <AnimatePresence>
                {web.map(({ edge, key, from, to }, i) => (
                  <motion.g key={key} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
                    <Route from={from} to={to} confidence={edge.confidence} tone="web" delay={reduceMotion || active >= 0 ? null : 0.3 + (i % 30) * 0.07} />
                  </motion.g>
                ))}
              </AnimatePresence>
            </g>
            <AnimatePresence>
              {routes.map(({ edge, key, from, to }, i) => (
                <motion.g key={`${active}:${key}`} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                  <Route from={from} to={to} confidence={edge.confidence} delay={reduceMotion ? null : 0.6 + (i % 16) * 0.09} />
                </motion.g>
              ))}
            </AnimatePresence>
            {points.map((point) => (
              <g key={point.id} className={map.anchor} style={pinStyle(point)}>
                <circle className={styles.pin} data-state={isHere.has(point.id) ? 'here' : isKnown(point.id) ? 'known' : 'later'} r={4} />
              </g>
            ))}
            {eraPlaces.map((point) => (
              <g key={point.id} className={map.anchor} style={pinStyle(point)}>
                <circle className={styles.ring} r={9} />
                <circle className={styles.spot} r={3.5} />
              </g>
            ))}
            {place && (
              <g key={event?.id} className={map.anchor} style={pinStyle(place)}>
                <circle className={styles.ring} r={11} />
                <circle className={styles.spot} r={4.5} />
              </g>
            )}
            {plants.map(({ id, lead, art, label, main, x, y, width, height }, i) => {
              const centre = grown.get(id)!
              const [dx, dy] = [centre.x - x, centre.y - y]
              const top = dy - height / 2
              return (
                <g key={`${active}-${id}`} className={map.anchor} style={pinStyle(toMap({ x, y }))}>
                  <motion.g
                    initial={reduceMotion ? false : { opacity: 0, scale: 0.2 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', bounce: 0.32, duration: 0.9, delay: main ? 0.95 + i * 0.09 : 0.45 }}
                    style={{ originX: '0px', originY: '0px', transformBox: 'view-box' }}
                  >
                    <path className={styles.stem} d={`M0 0L${dx} ${art ? top + art / 2 : dy}`} />
                    {lead ? (
                      <>
                        <circle className={styles.disc} cx={dx} cy={top + art / 2} r={art / 2} style={{ fill: `color-mix(in oklab, ${terpeneColor(lead)} 30%, #fff)` }} />
                        <image href={bloomSrc(id, 256)} x={dx - art * 0.45} y={top + art * 0.05} width={art * 0.9} height={art * 0.9} />
                        <text className={styles.name} x={dx} y={top + art + 15}>
                          {label}
                        </text>
                      </>
                    ) : (
                      <MapTag lines={[label]} box={{ x: dx - width / 2, y: top, width, height }} />
                    )}
                  </motion.g>
                </g>
              )
            })}
            {sign && (
              <motion.g key={`${active}-place`} initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, delay: 0.6 }}>
                <g className={map.anchor} style={pinStyle(toMap(sign))}>
                  <MapTag
                    lines={placeLines}
                    titled
                    box={{ x: grown.get('')!.x - sign.x - sign.width / 2, y: grown.get('')!.y - sign.y - sign.height / 2, width: sign.width, height: sign.height }}
                  />
                </g>
              </motion.g>
            )}
          </g>
        </svg>
        <AnimatePresence initial={false}>
          {event && (
            <motion.p
              key={headline(event.yearLabel)}
              className={styles.when}
              style={{ '--letters': Math.max(6, longestLine(headline(event.yearLabel))) } as CSSProperties}
              initial={reduceMotion ? false : { opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -60 }}
              transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
            >
              {headline(event.yearLabel)}
            </motion.p>
          )}
        </AnimatePresence>
        <p className={styles.key} data-on={routes.length > 0 || undefined}>
          Lines run from parent to offspring. Dashed: disputed.
        </p>
        <ol className={styles.progress}>
          {chapters.map(({ era }, i) => (
            <li key={era.id}>
              <i style={{ transform: `scaleX(${doneOf(i)})` }} />
            </li>
          ))}
        </ol>
      </div>

      <div className={styles.eras}>
        {chapters.map(({ era, told, more }, i) => (
          <section key={era.id} id={era.id} className={styles.era} aria-labelledby={`${era.id}-title`}>
            <header className={styles.title} data-step>
              <span aria-hidden="true">{i + 1}</span>
              <h2 id={`${era.id}-title`}>{era.name}</h2>
              {ERA_YEARS[era.id] && <p>{ERA_YEARS[era.id]}</p>}
            </header>
            <ol className={styles.events}>{told.map((item) => card(item))}</ol>
            {more.length > 0 && (
              <details className={styles.more}>
                <summary>
                  <strong>{more.length} more from this era</strong>
                  <span>{more.map(({ title }) => title).join('. ')}.</span>
                </summary>
                <ol className={styles.events}>{more.map((item) => card(item))}</ol>
              </details>
            )}
          </section>
        ))}
      </div>

      <nav className={styles.rail} aria-label="Eras">
        <ol>
          {chapters.map(({ era }, i) => (
            <li key={era.id} data-done={doneOf(i) === 1 || undefined}>
              <a href={`#${era.id}`} aria-current={step?.era === era ? 'step' : undefined}>
                <b>{i + 1}</b>
                <span>{era.name}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </section>
  )
}
