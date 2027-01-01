'use client'

import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { shortName } from '@/lib/genealogy'
import { ancestorsOf } from '@/lib/lineage'
import { clusterPoints, placeLabels, type Box, type Cluster, type MapPoint } from '@/lib/spread'
import type { SlimLineage } from './slim'
import Bloom, { bloomSrc } from './Bloom'
import { boxAround, fit, type Size } from './camera'
import styles from './AtlasMap.module.scss'
import map from './Map.module.scss'
import MapTag, { tagSize } from './MapTag'
import Route from './Route'
import { terpeneColor } from '@/lib/terpeneColors'
import { strainHref } from './strainHref'
import { plainClick } from './useStrain'
import { useStill } from './useStill'
import { useViewport } from './useViewport'
import ZoomButtons from './ZoomButtons'

interface Props {
  lineage: SlimLineage
  points: MapPoint[]
  selectedId: string
  onSelect: (id: string) => void
  /** Strains that pass the era filter. The selected strain and its ancestors always show. */
  allowed: Set<string>
  /** Set while the map shows the years instead of one family. */
  years: {
    /** Strains whose light is on. */
    lit: Set<string>
    /** Lines draw themselves in, instead of being there. */
    live: boolean
  } | null
}

/** The part of the drawing that holds land. */
const WORLD: Box = { x: 68, y: 0, width: 845, height: 445 }
const ASSUMED: Size = { width: 1440, height: 756 }
const MAX_ZOOM = 26
/** From this zoom on there is room to name every pin, with its country. */
const CLOSE_UP = 4

/** Width of the list of an opened group, which lies over the left side. On phones it covers the map. */
const LIST = 400
/** On wide screens the strain's card lies over the right side of the map. */
const openArea = ({ width, height }: Size, { listed = false, card = true }: { listed?: boolean; card?: boolean }): Box => {
  // Without the card the running year stands at the left, so the world moves over a little.
  const left = listed && width >= 768 ? LIST : !card && width >= 1088 ? width * 0.12 : 0
  const right = !card || width < 1088 ? 0 : 380 + Math.min(64, width * 0.04)
  return { x: left, y: 0, width: width - left - right, height }
}

export default function AtlasMap({ lineage, points, selectedId, onSelect, allowed, years }: Props) {
  const still = useStill()
  const nodeOf = useMemo(() => new Map(lineage.nodes.map((node) => [node.id, node])), [lineage])
  const pointOf = useMemo(() => new Map(points.map((point) => [point.id, point])), [points])
  /** What the map is about: one strain's family, or the whole world through the years. */
  const scene = years ? null : selectedId
  const familyOf = (id: string | null) => new Set(id === null ? [] : [id, ...ancestorsOf(lineage, id)])
  // eslint-disable-next-line react-hooks/exhaustive-deps -- familyOf only reads the lineage
  const family = useMemo(() => familyOf(scene), [lineage, scene])
  const [opened, setOpened] = useState<string[] | null>(null)
  const list = useRef<HTMLDivElement>(null)

  const frame = (size: Size, scene: string | null) => {
    const area = openArea(size, { card: scene !== null })
    const points = [...familyOf(scene)].flatMap((id) => pointOf.get(id) ?? [])
    // A little in from the edge, so that the light of Hawaii is whole.
    if (points.length === 0) return fit(WORLD, { ...area, x: area.x + 12, width: area.width - 24 }, 6)
    const inset = size.width < 700 ? 50 : 90
    const view = fit(boxAround(points)!, { x: inset, y: inset, width: area.width - inset * 2, height: area.height - inset * 2 - 20 }, 6)
    // Never smaller than the whole world drawn as large as it fits.
    const world = fit(WORLD, area, 6)
    return view.k < world.k ? world : view
  }
  const { box, size, view, flyTo, zoomBy, showAll, touchAction, handlers } = useViewport({
    content: WORLD,
    maxK: MAX_ZOOM,
    assumed: ASSUMED,
    scene,
    home: frame,
    open: (current) => openArea(current, { listed: opened !== null, card: scene !== null }),
  })

  useEffect(() => {
    if (!opened) return
    list.current?.focus({ preventScroll: true })
    // Beside the list the map goes close, so the group comes apart.
    const members = boxAround(points.filter(({ id }) => opened.includes(id)))
    const area = openArea(size, { listed: true, card: scene !== null })
    const inset = Math.min(90, area.width * 0.2)
    if (members) flyTo(fit(members, { x: area.x + inset, y: inset, width: area.width - inset * 2, height: area.height - inset * 2 }, 14))
    // Once for each group that is opened, not again when the map has moved.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened])

  const nameOf = (id: string) => shortName(nodeOf.get(id)?.name ?? id)
  const touch = size.width < 700 ? 40 : 32
  /** Lines of the years: into every strain of the era, also from an older parent, whose home then shows as a dim dot. */
  const crossings = years ? lineage.edges.filter(({ parent, child }) => allowed.has(child) && pointOf.has(parent) && pointOf.has(child)) : []
  const older = new Set(crossings.map(({ parent }) => parent))
  const shown = points.filter(({ id }) => allowed.has(id) || family.has(id) || older.has(id))
  const litIn = ({ ids }: Cluster) => (years ? ids.filter((id) => years.lit.has(id)).length : ids.length)
  const allClusters = clusterPoints(shown, touch / view.k)
  // Pins outside the frame are left out, so the Tab key only visits what can be seen.
  const clusters = allClusters.filter(({ x, y }) => {
    const [left, top] = [x * view.k + view.x, y * view.k + view.y]
    return left > -20 && left < size.width + 20 && top > -20 && top < size.height + 20
  })
  const homeOf = new Map(allClusters.flatMap((cluster) => cluster.ids.map((id) => [id, cluster] as const)))

  /** The strain whose bloom stands for this pin: the selected one, or an ancestor. */
  const faceOf = ({ ids }: Cluster) => {
    const id = ids.includes(selectedId) && !years ? selectedId : ids.find((member) => family.has(member) && nodeOf.get(member)?.lead)
    const lead = id && nodeOf.get(id)?.lead
    return lead ? { id, lead } : null
  }
  const small = size.width < 700
  const radius = (cluster: Cluster) => {
    if (faceOf(cluster)) return cluster.ids.includes(selectedId) ? (small ? 30 : 46) : small ? 20 : 27
    const count = litIn(cluster)
    if (count === 0) return 3.5
    return count === 1 ? (family.has(cluster.ids[0]!) ? 9 : 5.5) : 11 + Math.sqrt(count) * 2
  }
  const stateOf = ({ ids }: Cluster) => (years ? 'other' : ids.includes(selectedId) ? 'selected' : ids.some((id) => family.has(id)) ? 'ancestor' : 'other')
  const RANK = { other: 0, ancestor: 1, selected: 2 }
  clusters.sort((a, b) => RANK[stateOf(a)] - RANK[stateOf(b)])

  const routes = (years ? crossings : lineage.edges).flatMap((edge) => {
    if (years ? !years.lit.has(edge.child) : !family.has(edge.parent) || !family.has(edge.child)) return []
    const from = homeOf.get(edge.parent)
    const to = homeOf.get(edge.child)
    return from && to && from !== to ? [{ edge, from, to }] : []
  })

  const isClose = view.k > CLOSE_UP
  const tags = clusters
    .filter((cluster) => litIn(cluster) > 0)
    .filter(({ ids }) => isClose || ids.some((id) => family.has(id)))
    .map((cluster) => {
      const names = cluster.ids.filter((id) => isClose || family.has(id)).sort((a, b) => Number(b === selectedId) - Number(a === selectedId))
      const lines = names.length > 3 ? [...names.slice(0, 2).map(nameOf), `and ${names.length - 2} more`] : names.map(nameOf)
      const country = nodeOf.get(names[0]!)?.country
      if (isClose && country && !opened) lines.push(country)
      const titled = names[0] === selectedId
      return {
        id: cluster.key,
        x: cluster.x * view.k + view.x,
        y: cluster.y * view.k + view.y,
        radius: radius(cluster) + 2,
        related: names.some((id) => family.has(id)),
        titled,
        lines,
        ...tagSize(lines),
      }
    })
    .sort((a, b) => Number(b.titled) - Number(a.titled) || Number(b.related) - Number(a.related))
  const others = clusters
    .filter(({ ids }) => !isClose && !ids.some((id) => family.has(id)))
    .map((cluster) => ({ id: cluster.key, x: cluster.x * view.k + view.x, y: cluster.y * view.k + view.y, radius: radius(cluster) }))
  // Names stay out from under the list and the card.
  const free = openArea(size, { listed: opened !== null, card: scene !== null })
  const boxes = placeLabels(tags, { x: free.x + 4, y: 4, width: free.width - 8, height: size.height - 70 }, others)
  const tagOf = new Map(tags.map((tag) => [tag.id, tag]))

  const openCluster = (cluster: Cluster) => setOpened(cluster.ids)
  const close = () => {
    setOpened(null)
    box.current?.focus({ preventScroll: true })
  }
  const townOf = (id: string) => nodeOf.get(id)?.place?.replace(/\s*\([^)]*\)/g, '') ?? ''
  /** The opened group by town, the town with most strains first. */
  const byTown = new Map<string, string[]>()
  for (const id of opened ?? []) byTown.set(townOf(id), [...(byTown.get(townOf(id)) ?? []), id])
  const towns = [...byTown].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))

  return (
    <div className={styles.frame}>
      <div
        ref={box}
        className={styles.map}
        style={{ touchAction }}
        tabIndex={0}
        role="group"
        aria-label={`World map of strain origins. ${years ? 'Lights are homes, lines run from parent to offspring.' : `${nameOf(selectedId)} and its ancestors are highlighted.`} Arrow keys move the map, plus and minus zoom, zero shows the whole world.`}
        {...handlers}
      >
        <svg viewBox={`0 0 ${size.width} ${size.height}`} data-night-map="" style={{ '--inv': 1 / view.k } as CSSProperties}>
          <defs>
            <radialGradient id="glow">
              <stop offset="0.15" stopColor="#c4ff78" stopOpacity="0.75" />
              <stop offset="0.45" stopColor="#32cd32" stopOpacity="0.28" />
              <stop offset="1" stopColor="#32cd32" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
            <use href="/history/land.svg#land" className={styles.land} />
            <use href="/history/land.svg#grid" className={styles.grid} />
            {routes.map(({ edge, from, to }) => (
              <Route
                key={`${scene}:${edge.parent}>${edge.child}`}
                from={from}
                to={to}
                confidence={edge.confidence}
                tone={years ? 'night' : 'lead'}
                delay={years?.live && !still ? 0 : null}
              />
            ))}
            {clusters.map((cluster) => {
              const only = cluster.ids.length === 1 ? cluster.ids[0]! : null
              const state = stateOf(cluster)
              const r = radius(cluster)
              const face = faceOf(cluster)
              const style = { '--x': `${cluster.x}px`, '--y': `${cluster.y}px` } as CSSProperties
              const lit = litIn(cluster)
              const inner = (
                <>
                  <circle className={styles.halo} r={lit ? r * 2.4 + 6 : 0} />
                  {years?.live && lit > 0 && <circle key={lit} className={styles.flare} r={r} />}
                  <circle className={styles.hit} r={Math.max(22, r + 4)} />
                  <circle className={styles.pin} r={r} data-dark={lit === 0 || undefined} style={face ? { fill: `color-mix(in oklab, ${terpeneColor(face.lead)} 28%, #fff)` } : undefined} />
                  {face && <image href={bloomSrc(face.id, 256)} x={-r * 0.9} y={-r * 0.9} width={r * 1.8} height={r * 1.8} />}
                </>
              )
              if (only)
                return (
                  <a
                    key={cluster.key}
                    className={`${map.anchor} ${styles.marker}`}
                    style={style}
                    data-state={state}
                    href={strainHref(only)}
                    aria-label={[nameOf(only), nodeOf.get(only)?.place].filter(Boolean).join(', ')}
                    aria-current={only === selectedId || undefined}
                    onClick={(event) => {
                      if (!plainClick(event)) return
                      event.preventDefault()
                      onSelect(only)
                    }}
                  >
                    {inner}
                    <title>{nameOf(only)}</title>
                  </a>
                )
              const open = () => openCluster(cluster)
              return (
                <g
                  key={cluster.key}
                  className={`${map.anchor} ${styles.marker}`}
                  style={style}
                  data-state={state}
                  role="button"
                  tabIndex={0}
                  aria-label={`${cluster.ids.length} strains: ${cluster.ids.slice(0, 5).map(nameOf).join(', ')}${cluster.ids.length > 5 ? ' and more' : ''}. Open.`}
                  onClick={open}
                  onKeyDown={(event: KeyboardEvent) => {
                    if (event.key !== 'Enter' && event.key !== ' ') return
                    event.preventDefault()
                    open()
                  }}
                >
                  {inner}
                  <g transform={face ? `translate(${r * 0.74} ${-r * 0.74})` : undefined}>
                    {face && <circle className={styles.badge} r={13} />}
                    {lit > 1 && (
                      <text className={styles.count} dy="0.35em">
                        {lit}
                      </text>
                    )}
                  </g>
                </g>
              )
            })}
            {tags.map((tag) => {
              const place = boxes.get(tag.id)
              const cluster = tagOf.has(tag.id) && clusters.find(({ key }) => key === tag.id)
              return (
                place &&
                cluster && (
                  <g key={tag.id} className={`${map.anchor} ${styles.tag}`} style={{ '--x': `${cluster.x}px`, '--y': `${cluster.y}px` } as CSSProperties}>
                    <MapTag lines={tag.lines} titled={tag.titled} box={{ ...place, x: place.x - tag.x, y: place.y - tag.y }} />
                  </g>
                )
              )
            })}
          </g>
        </svg>
      </div>
      <ZoomButtons all="Whole world" onZoom={zoomBy} onAll={showAll} right={years !== null} />
      {opened && (
        <div
          ref={list}
          className={styles.list}
          role="dialog"
          aria-label="Strains at this place"
          tabIndex={-1}
          onKeyDown={(event) => event.key === 'Escape' && close()}
        >
          <div className={styles.listHead}>
            <h2>{opened.length} strains {towns.length === 1 ? `from ${towns[0]![0]}` : 'from around here'}</h2>
            <button type="button" onClick={close}>
              Close
            </button>
          </div>
          <div className={styles.towns}>
            {towns.map(([town, members]) => (
              <section key={town} aria-label={town}>
                {towns.length > 1 && <h3>{town}</h3>}
                <ul>
                  {members
                    // Blooms first: a strain without terpene data has none.
                    .sort((a, b) => Number(!nodeOf.get(a)?.lead) - Number(!nodeOf.get(b)?.lead) || nameOf(a).localeCompare(nameOf(b)))
                    .map((id, i) => (
                      <li key={id} style={{ '--i': i } as CSSProperties} data-bloom={nodeOf.get(id)?.lead ? '' : undefined}>
                        <button
                          type="button"
                          aria-current={id === selectedId || undefined}
                          onClick={() => {
                            onSelect(id)
                            close()
                          }}
                        >
                          {nodeOf.get(id)?.lead && <Bloom strain={nodeOf.get(id)!} width={128} />}
                          <span>{nameOf(id)}</span>
                        </button>
                      </li>
                    ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
