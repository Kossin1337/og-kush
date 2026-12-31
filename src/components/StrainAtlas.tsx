'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { ancestorsOf, childrenOf, parentsOf, type Relative } from '@/lib/lineage'
import type { Confidence, Lineage } from '@/lib/types'
import type { MapPoint } from '@/lib/spread'
import SourceList from './SourceList'
import styles from './StrainAtlas.module.scss'

interface Props {
  lineage: Lineage
  land: string
  points: MapPoint[]
  /** Ids that have their own strain page. */
  profiled: string[]
}

const CONFIDENCE_LABEL: Record<Confidence, string> = {
  documented: 'documented',
  'widely-reported': 'widely reported',
  disputed: 'disputed',
}

/** A gentle arc between two map points. */
const arc = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  const lift = Math.hypot(b.x - a.x, b.y - a.y) * 0.25
  return `M${a.x},${a.y} Q${(a.x + b.x) / 2},${(a.y + b.y) / 2 - lift} ${b.x},${b.y}`
}

export default function StrainAtlas({ lineage, land, points, profiled }: Props) {
  const requested = useSearchParams().get('strain')
  const initial = lineage.nodes.find(({ id }) => id === requested) ?? lineage.nodes.find(({ id }) => id === 'og-kush')
  const [selectedId, setSelectedId] = useState(initial?.id ?? lineage.nodes[0]?.id ?? '')
  const reduceMotion = useReducedMotion()

  const selected = lineage.nodes.find(({ id }) => id === selectedId)
  if (!selected) return <p>No lineage data yet.</p>

  const ancestors = ancestorsOf(lineage, selectedId)
  const inTree = new Set([selectedId, ...ancestors])
  const pointOf = new Map(points.map((point) => [point.id, point]))
  const routes = lineage.edges.flatMap((edge) => {
    const from = pointOf.get(edge.parent)
    const to = pointOf.get(edge.child)
    const visible = from && to && inTree.has(edge.parent) && inTree.has(edge.child)
    return visible && (from.x !== to.x || from.y !== to.y) ? [{ edge, d: arc(from, to) }] : []
  })
  const parents = parentsOf(lineage, selectedId)
  const children = childrenOf(lineage, selectedId)

  const relativeButtons = (title: string, items: Relative[], empty: string) => (
    <div className={styles.branch}>
      <h3>{title}</h3>
      {items.length === 0 && <p>{empty}</p>}
      <ul>
        {items.map(({ node, edge }) => (
          <li key={node.id}>
            <button type="button" className={styles[edge.confidence]} onClick={() => setSelectedId(node.id)}>
              {node.name}
              <small>{CONFIDENCE_LABEL[edge.confidence]}</small>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )

  return (
    <>
      <label className={styles.picker}>
        Strain
        <select value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>
          {(['landrace', 'cultivar'] as const).map((kind) => (
            <optgroup key={kind} label={kind === 'landrace' ? 'Landraces' : 'Cultivars'}>
              {lineage.nodes
                .filter((node) => node.kind === kind)
                .sort((a, b) => a.name.localeCompare(b.name))
                .map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </label>
      <svg className={styles.map} viewBox="0 0 1000 480" role="img" aria-label={`World map showing the origins of ${selected.name} and its ancestors`}>
        <path className={styles.land} d={land} />
        {routes.map(({ edge, d }) => (
          <motion.path
            key={`${selectedId}-${edge.parent}-${edge.child}`}
            className={edge.confidence === 'disputed' ? styles.routeDisputed : styles.route}
            d={d}
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          />
        ))}
        {points.map(({ id, x, y }) => (
          <circle
            key={id}
            className={id === selectedId ? styles.current : inTree.has(id) ? styles.ancestor : styles.point}
            cx={x}
            cy={y}
            r={id === selectedId ? 9 : inTree.has(id) ? 6 : 4}
            onClick={() => setSelectedId(id)}
          >
            <title>{lineage.nodes.find((node) => node.id === id)?.name}</title>
          </circle>
        ))}
      </svg>
      <p className={styles.key}>
        {points.some(({ id }) => id === selectedId) && `The orange pin is ${selected.name}. `}Green pins are its ancestors. Dashed lines are disputed links. Strains without a
        known place appear only in the family tree below.
      </p>
      <div className={styles.tree}>
        {relativeButtons('Parents', parents, selected.kind === 'landrace' ? 'A landrace: no recorded cross.' : 'No sourced parents.')}
        <AnimatePresence mode="wait" initial={false}>
          <motion.article
            key={selectedId}
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <h2>{selected.name}</h2>
            <p>
              {selected.origin
                ? [selected.origin.place, selected.origin.country].filter(Boolean).join(', ')
                : 'Exact place unknown, so it has no pin on the map'}
              {selected.era && <><br />{selected.era}</>}
              {selected.breeder && <><br />{selected.breeder}</>}
            </p>
            {selected.story && <p>{selected.story}</p>}
            {profiled.includes(selectedId) && (
              <p>
                <Link href={`/strains/${selectedId}`}>See the terpenes in {selected.name}</Link>
              </p>
            )}
            <SourceList sources={selected.sources} />
          </motion.article>
        </AnimatePresence>
        {relativeButtons('Offspring', children, 'No sourced offspring.')}
      </div>
    </>
  )
}
