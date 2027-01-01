'use client'

import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { ancestorDistances, descendantDistances, type GraphLayout, type GraphNode } from '@/lib/genealogy'
import type { SlimLineage } from './slim'
import { bloomSrc } from './Bloom'
import { boxAround, fit, type Size, type View } from './camera'
import styles from './FamilyGraph.module.scss'
import { strainHref } from './strainHref'
import { useViewport } from './useViewport'
import ZoomButtons from './ZoomButtons'

interface Props {
  lineage: SlimLineage
  layout: GraphLayout
  selectedId: string
  onSelect: (id: string) => void
  /** Links to highlight instead of the selected strain's family, as "parent>child". */
  path: Set<string> | null
}

const PAD = 40
const ASSUMED: Size = { width: 1440, height: 700 }
/** Letters of the family never get smaller than this, in px. */
const LEAST = 11.5
const LETTERS = 13.5
/** Smaller than this only the family has names: the others are the crowd it stands in. */
const CROWD = 0.62
const larger = (k: number) => Math.min(2.2, Math.max(1, LEAST / LETTERS / k))

/** Every strain and cross in one drawing. Ancestors sit to the left, descendants to the right. */
export default function FamilyGraph({ lineage, layout, selectedId, onSelect, path }: Props) {
  const nodeOf = useMemo(() => new Map(layout.nodes.map((node) => [node.id, node])), [layout])
  const detailOf = useMemo(() => new Map(lineage.nodes.map((node) => [node.id, node])), [lineage])
  const up = useMemo(() => ancestorDistances(lineage, selectedId), [lineage, selectedId])
  const down = useMemo(() => descendantDistances(lineage, selectedId), [lineage, selectedId])
  const onPath = useMemo(() => new Set([...(path ?? [])].flatMap((key) => key.split('>'))), [path])
  const [cursor, setCursor] = useState<string | null>(null)
  const links = useRef(new Map<string, HTMLElement>())

  const content = { width: layout.width + PAD * 2, height: layout.height + PAD }

  /** All of the family, as large as the frame allows. */
  const frame = (ids: Iterable<string>, size: Size): View => {
    const nodes = [...ids].flatMap((id) => nodeOf.get(id) ?? [])
    const inner = { x: 28, y: 44, width: size.width - 56, height: size.height - 84 }
    let view = { k: 1.15, x: 0, y: 0 }
    // The smaller the drawing, the larger the names stand in it, and the names must fit as well.
    for (let i = 0; i < 4; i++) {
      const wide = larger(view.k)
      const family = boxAround(
        nodes.flatMap(({ x, y, width }) => [
          { x: x + PAD - 10, y: y - 14 },
          { x: x + PAD + width * wide, y: y + 14 },
        ]),
      )
      view = fit(family ?? { x: 0, y: 0, ...content }, inner, 1.15)
    }
    return view
  }
  const wanted = path ? onPath : [selectedId, ...up.keys(), ...down.keys()]
  const { box, size, view, flyTo, zoomBy, showAll, touchAction, handlers } = useViewport({
    content: { x: 0, y: 0, ...content },
    maxK: 2.5,
    assumed: ASSUMED,
    home: (current) => frame(wanted, current),
  })

  const key = `${selectedId}|${[...(path ?? [])].join()}`
  const framed = useRef(key)
  useEffect(() => {
    if (framed.current === key) return
    framed.current = key
    flyTo(frame(wanted, size))
  })

  const stateOf = (id: string) => {
    if (path) return onPath.has(id) ? 'path' : 'other'
    if (id === selectedId) return 'selected'
    return up.has(id) ? 'ancestor' : down.has(id) ? 'descendant' : 'other'
  }
  const distanceOf = (id: string) => up.get(id) ?? down.get(id) ?? 0
  const edgeState = (parent: string, child: string) => {
    if (path) return path.has(`${parent}>${child}`) ? 'path' : 'other'
    if ((child === selectedId || up.has(child)) && up.has(parent)) return 'ancestor'
    return (parent === selectedId || down.has(parent)) && down.has(child) ? 'descendant' : 'other'
  }

  /** The names there is room for, the nearest relatives first. The others show when they are pointed at. */
  const k = Math.round(view.k * 50) / 50
  const wide = larger(k)
  const named = useMemo(() => {
    const family = layout.nodes.filter(({ id }) => (path ? onPath.has(id) : id === selectedId || up.has(id) || down.has(id)))
    const near = (id: string) => (id === selectedId ? 0 : (up.get(id) ?? down.get(id) ?? 1))
    const line = LETTERS * wide * 1.02
    const taken: { x: number; right: number; y: number }[] = []
    const names = new Set<string>()
    for (const { id, x, y, width } of family.toSorted((a, b) => near(a.id) - near(b.id))) {
      const right = x + width * wide
      if (taken.some((one) => Math.abs(one.y - y) < line && one.x < right && one.right > x)) continue
      taken.push({ x, right, y })
      names.add(id)
    }
    return names
  }, [layout, path, onPath, selectedId, up, down, wide])

  // One tab stop; arrow keys walk the tree.
  const stop = cursor && nodeOf.has(cursor) ? cursor : selectedId
  const walk = (event: KeyboardEvent, node: GraphNode) => {
    const nearest = (ids: string[]) =>
      ids.flatMap((id) => nodeOf.get(id) ?? []).sort((a, b) => Math.abs(a.y - node.y) - Math.abs(b.y - node.y))[0]
    const column = layout.nodes.filter(({ layer }) => layer === node.layer).sort((a, b) => a.y - b.y)
    const next = {
      ArrowLeft: () => nearest(layout.edges.filter(({ child }) => child === node.id).map(({ parent }) => parent)),
      ArrowRight: () => nearest(layout.edges.filter(({ parent }) => parent === node.id).map(({ child }) => child)),
      ArrowUp: () => column[column.indexOf(node) - 1],
      ArrowDown: () => column[column.indexOf(node) + 1],
    }[event.key]
    if (!next) return
    event.preventDefault()
    event.stopPropagation()
    const to = next()
    if (!to) return
    setCursor(to.id)
    links.current.get(to.id)?.focus({ preventScroll: true })
    const x = (to.x + PAD) * view.k + view.x
    const y = to.y * view.k + view.y
    if (x < 20 || x + to.width * view.k > size.width - 20 || y < 30 || y > size.height - 90)
      flyTo({ ...view, x: view.x + size.width / 2 - x, y: view.y + size.height / 2 - y })
  }

  /** Links without an opened source. */
  const faint = useMemo(() => new Set(lineage.edges.filter(({ check }) => check === 'excerpt').map(({ parent, child }) => `${parent}>${child}`)), [lineage])
  const order = { other: 0, descendant: 1, ancestor: 1, path: 1 }
  const edges = layout.edges
    .map((edge) => ({ ...edge, state: edgeState(edge.parent, edge.child) as keyof typeof order }))
    .sort((a, b) => order[a.state] - order[b.state])

  return (
    <div className={styles.frame}>
      <div
        ref={box}
        className={styles.graph}
        style={{ touchAction, aspectRatio: `${content.width} / ${content.height}` }}
        role="group"
        aria-label={`Family tree of ${layout.nodes.length} strains and ${layout.edges.length} links. Inside, left and right arrow keys follow parents and offspring, up and down move within a generation, Enter selects. The same information is in the text version below.`}
        {...handlers}
      >
        <svg viewBox={`0 0 ${size.width} ${size.height}`}>
          <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
            <g transform={`translate(${PAD} 0)`}>
              {edges.map(({ parent, child, confidence, d, state }) => (
                <path
                  key={`${parent}>${child}`}
                  className={styles.edge}
                  d={d}
                  data-state={state}
                  data-confidence={confidence}
                  data-faint={faint.has(`${parent}>${child}`) || undefined}
                  style={{ '--step': Math.max(distanceOf(parent), distanceOf(child)) } as CSSProperties}
                />
              ))}
              {layout.unlinkedTop !== null && (
                <text className={styles.note} y={layout.unlinkedTop}>
                  No recorded crosses
                </text>
              )}
              {layout.nodes.map((node) => {
                const detail = detailOf.get(node.id)
                const state = stateOf(node.id)
                // Blooms only for the highlighted family, so the drawing loads a handful of pictures and not a hundred.
                const bloom = state !== 'other' && detail?.lead
                return (
                  <a
                    key={node.id}
                    ref={(element) => {
                      if (element) links.current.set(node.id, element)
                      else links.current.delete(node.id)
                    }}
                    className={styles.node}
                    href={strainHref(node.id, 'family')}
                    data-state={state}
                    data-quiet={(state === 'other' ? k < CROWD : !named.has(node.id)) || undefined}
                    data-kind={detail?.kind}
                    data-confidence={detail?.confidence}
                    style={{ '--step': distanceOf(node.id) } as CSSProperties}
                    tabIndex={node.id === stop ? 0 : -1}
                    aria-current={node.id === selectedId || undefined}
                    onKeyDown={(event) => walk(event, node)}
                    onFocus={() => setCursor(node.id)}
                    onClick={(event) => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey) return
                      event.preventDefault()
                      onSelect(node.id)
                    }}
                  >
                    <g transform={state === 'other' ? undefined : `translate(${node.x + 4} ${node.y}) scale(${wide}) translate(${-node.x - 4} ${-node.y})`}>
                      <rect x={node.x} y={node.y - 12} width={node.width} height={24} rx={12} />
                      <text x={node.x + (bloom ? 22 : 18)} y={node.y} dy="0.35em">
                        {node.label}
                      </text>
                    </g>
                    {bloom ? (
                      <>
                        <circle className={styles.disc} cx={node.x + 4} cy={node.y} r={13} />
                        <image href={bloomSrc(node.id, 64)} x={node.x - 8} y={node.y - 12} width={24} height={24} />
                      </>
                    ) : detail?.kind === 'landrace' ? (
                      <path className={styles.mark} d={`M${node.x + 9} ${node.y - 5}l5 5l-5 5l-5 -5z`} />
                    ) : (
                      <circle className={styles.mark} cx={node.x + 9} cy={node.y} r={3.5} />
                    )}
                  </a>
                )
              })}
            </g>
          </g>
        </svg>
      </div>
      <ZoomButtons below all={`All ${layout.nodes.length}`} onZoom={zoomBy} onAll={showAll} />
    </div>
  )
}
