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
import { useViewport } from './useViewport'
import ZoomButtons from './ZoomButtons'

interface Props {
  lineage: SlimLineage
  points: MapPoint[]
  selectedId: string
  onSelect: (id: string) => void
  /** Strains that pass the era filter. The selected strain and its ancestors always show. */
  allowed: Set<string>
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
const openArea = ({ width, height }: Size, listed = false): Box => {
  const left = listed && width >= 768 ? LIST : 0
  const right = width < 1088 ? 0 : 380 + Math.min(64, width * 0.04)
  return { x: left, y: 0, width: width - left - right, height }
}

export default function AtlasMap({ lineage, points, selectedId, onSelect, allowed }: Props) {
  const nodeOf = useMemo(() => new Map(lineage.nodes.map((node) => [node.id, node])), [lineage])
  const pointOf = useMemo(() => new Map(points.map((point) => [point.id, point])), [points])
  const family = useMemo(() => new Set([selectedId, ...ancestorsOf(lineage, selectedId)]), [lineage, selectedId])
  const [opened, setOpened] = useState<string[] | null>(null)
  const list = useRef<HTMLDivElement>(null)

  const frameFamily = (size: Size) => {
    const area = openArea(size)
    const points = [...family].flatMap((id) => pointOf.get(id) ?? [])
    if (points.length === 0) return fit(WORLD, area, 6)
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
    home: frameFamily,
    open: (current) => openArea(current, opened !== null),
  })

  // A new selection, wherever it was made, brings its ancestors into view.
  const framed = useRef(selectedId)
  useEffect(() => {
    if (framed.current === selectedId) return
    framed.current = selectedId
    flyTo(frameFamily(size))
  })

  useEffect(() => {
    if (!opened) return
    list.current?.focus({ preventScroll: true })
    // Beside the list the map goes close, so the group comes apart.
    const members = boxAround(points.filter(({ id }) => opened.includes(id)))
    const area = openArea(size, true)
    const inset = Math.min(90, area.width * 0.2)
    if (members) flyTo(fit(members, { x: area.x + inset, y: inset, width: area.width - inset * 2, height: area.height - inset * 2 }, 14))
    // Once for each group that is opened, not again when the map has moved.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened])

  const nameOf = (id: string) => shortName(nodeOf.get(id)?.name ?? id)
  const touch = size.width < 700 ? 40 : 32
  const shown = points.filter(({ id }) => allowed.has(id) || family.has(id))
  const allClusters = clusterPoints(shown, touch / view.k)
  // Pins outside the frame are left out, so the Tab key only visits what can be seen.
  const clusters = allClusters.filter(({ x, y }) => {
    const [left, top] = [x * view.k + view.x, y * view.k + view.y]
    return left > -20 && left < size.width + 20 && top > -20 && top < size.height + 20
  })
  const homeOf = new Map(allClusters.flatMap((cluster) => cluster.ids.map((id) => [id, cluster] as const)))

  /** The strain whose bloom stands for this pin: the selected one, or an ancestor. */
  const faceOf = ({ ids }: Cluster) => {
    const id = ids.includes(selectedId) ? selectedId : ids.find((member) => family.has(member) && nodeOf.get(member)?.lead)
    const lead = id && nodeOf.get(id)?.lead
    return lead ? { id, lead } : null
  }
  const small = size.width < 700
  const radius = (cluster: Cluster) => {
    if (faceOf(cluster)) return cluster.ids.includes(selectedId) ? (small ? 30 : 46) : small ? 20 : 27
    return cluster.ids.length === 1 ? (family.has(cluster.ids[0]!) ? 9 : 6.5) : 11 + Math.sqrt(cluster.ids.length) * 2
  }
  const stateOf = ({ ids }: Cluster) => (ids.includes(selectedId) ? 'selected' : ids.some((id) => family.has(id)) ? 'ancestor' : 'other')
  const RANK = { other: 0, ancestor: 1, selected: 2 }
  clusters.sort((a, b) => RANK[stateOf(a)] - RANK[stateOf(b)])

  const routes = lineage.edges.flatMap((edge) => {
    if (!family.has(edge.parent) || !family.has(edge.child)) return []
    const from = homeOf.get(edge.parent)
    const to = homeOf.get(edge.child)
    return from && to && from !== to ? [{ edge, from, to }] : []
  })

  const isClose = view.k > CLOSE_UP
  const tags = clusters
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
  const free = openArea(size, opened !== null)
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
        aria-label={`World map of strain origins. ${nameOf(selectedId)} and its ancestors are highlighted. Arrow keys move the map, plus and minus zoom, zero shows the whole world.`}
        {...handlers}
      >
        <svg viewBox={`0 0 ${size.width} ${size.height}`} style={{ '--inv': 1 / view.k } as CSSProperties}>
          <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
            <use href="/history/land.svg#land" className={styles.land} />
            <use href="/history/land.svg#grid" className={styles.grid} />
            {routes.map(({ edge, from, to }) => (
              <Route key={`${selectedId}:${edge.parent}>${edge.child}`} from={from} to={to} confidence={edge.confidence} delay={null} />
            ))}
            {clusters.map((cluster) => {
              const only = cluster.ids.length === 1 ? cluster.ids[0]! : null
              const state = stateOf(cluster)
              const r = radius(cluster)
              const face = faceOf(cluster)
              const style = { '--x': `${cluster.x}px`, '--y': `${cluster.y}px` } as CSSProperties
              const inner = (
                <>
                  <circle className={styles.hit} r={Math.max(22, r + 4)} />
                  <circle className={styles.pin} r={r} style={face ? { fill: `color-mix(in oklab, ${terpeneColor(face.lead)} 28%, #fff)` } : undefined} />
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
                    <text className={styles.count} dy="0.35em">
                      {cluster.ids.length}
                    </text>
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
      <ZoomButtons all="Whole world" onZoom={zoomBy} onAll={showAll} />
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
