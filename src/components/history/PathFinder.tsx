'use client'

import { useMemo, useState } from 'react'
import { kinship, shortName, type Kinship } from '@/lib/genealogy'
import type { TreeEdge } from '@/lib/lineage'
import Bloom from './Bloom'
import Checked from './Checked'
import { CONFIDENCE_LABEL } from './confidence'
import styles from './PathFinder.module.scss'
import type { SlimLineage, SlimNode } from './slim'
import StrainPicker from './StrainPicker'

interface Props {
  lineage: SlimLineage
  selectedId: string
  onSelect: (id: string) => void
  onShow: (links: Set<string> | null) => void
}

const crosses = (n: number) => (n === 1 ? 'one generation' : `${['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n] ?? n} generations`)

function describe({ meet, fromA, fromB }: Kinship, name: (id: string) => string, a: string, b: string): string {
  if (fromA.length === 0 || fromB.length === 0) {
    const [older, younger, steps] = fromA.length === 0 ? [a, b, fromB.length] : [b, a, fromA.length]
    return steps === 1 ? `${name(older)} is a parent of ${name(younger)}.` : `${name(older)} is an ancestor of ${name(younger)}, ${crosses(steps)} back.`
  }
  if (fromA.length === 1 && fromB.length === 1) return `They share a parent: ${name(meet)}.`
  return `They share an ancestor: ${name(meet)}, ${crosses(fromA.length)} back from ${name(a)} and ${crosses(fromB.length)} back from ${name(b)}.`
}

/** Lines run down from the older strain at the top. */
function Line({ kin, lineage, nodeOf, onSelect }: { kin: Kinship; lineage: SlimLineage; nodeOf: Map<string, SlimNode>; onSelect: (id: string) => void }) {
  const checkOn = (link: TreeEdge) => lineage.edges.find(({ parent, child }) => parent === link.parent && child === link.child)?.check ?? null
  const strain = (id: string, className?: string) => {
    const node = nodeOf.get(id)!
    return (
      <button type="button" className={className} onClick={() => onSelect(id)}>
        <Bloom strain={node} width={128} />
        {shortName(node.name)}
      </button>
    )
  }
  const branch = (links: TreeEdge[]) =>
    links.length > 0 && (
      <ol>
        {[...links].reverse().map((edge) => (
          <li key={edge.child} data-confidence={edge.confidence} data-faint={checkOn(edge) === 'excerpt' || undefined}>
            <small>
              {CONFIDENCE_LABEL[edge.confidence]} <Checked check={checkOn(edge)} exceptions />
            </small>
            {strain(edge.child)}
          </li>
        ))}
      </ol>
    )
  return (
    <div className={styles.line} data-single={kin.fromA.length === 0 || kin.fromB.length === 0 || undefined}>
      {strain(kin.meet, styles.meet)}
      {branch(kin.fromA)}
      {branch(kin.fromB)}
    </div>
  )
}

export default function PathFinder({ lineage, selectedId, onSelect, onShow }: Props) {
  const [first, setFirst] = useState<string | null>(null)
  const [second, setSecond] = useState<string | null>(null)
  const [shown, setShown] = useState<string | null>(null)
  const a = first ?? selectedId
  const b = second ?? (a === 'sour-diesel' ? 'og-kush' : 'sour-diesel')

  const nodeOf = useMemo(() => new Map(lineage.nodes.map((node) => [node.id, node])), [lineage])
  const name = (id: string) => shortName(nodeOf.get(id)?.name ?? id)
  const kin = useMemo(() => (a === b ? null : kinship(lineage, a, b)), [lineage, a, b])
  const firm = useMemo(() => (kin?.disputed ? kinship(lineage, a, b, { skipDisputed: true }) : null), [lineage, a, b, kin])
  const pair = `${a}|${b}`

  const change = (set: (id: string) => void) => (id: string) => {
    set(id)
    setShown(null)
    onShow(null)
  }
  const toggle = () => {
    const showing = shown === pair
    setShown(showing ? null : pair)
    onShow(showing || !kin ? null : new Set([...kin.fromA, ...kin.fromB].map((edge) => `${edge.parent}>${edge.child}`)))
    if (!showing) document.getElementById('family-tree')?.scrollIntoView({ block: 'center' })
  }

  return (
    <section className={styles.finder} aria-labelledby="related-title">
      <div>
        <h2 id="related-title">How are these two related?</h2>
        <div className={styles.pickers}>
          <StrainPicker page="family" label="First strain" nodes={lineage.nodes} value={a} onChange={change(setFirst)} />
          <StrainPicker page="family" label="Second strain" nodes={lineage.nodes} value={b} onChange={change(setSecond)} />
        </div>
        <div aria-live="polite">
          {a === b && <p className={styles.answer}>Choose two different strains.</p>}
          {a !== b && !kin && (
            <p className={styles.answer}>No recorded line joins {name(a)} and {name(b)}. That is a gap in the sources, not proof that they are unrelated.</p>
          )}
          {kin && <p className={styles.answer}>{describe(kin, name, a, b)}</p>}
          {kin && kin.disputed > 0 && (
            <p>
              {kin.disputed === 1 ? 'One link in this line is disputed.' : `${kin.disputed} links in this line are disputed.`}{' '}
              {firm ? `Leaving disputed links out: ${describe(firm, name, a, b)}` : 'Without disputed links, no recorded line joins them.'}
            </p>
          )}
      </div>
      {kin && (
        <button type="button" className={styles.show} aria-pressed={shown === pair} onClick={toggle}>
          {shown === pair ? 'Stop showing it on the tree' : 'Show this line on the tree'}
        </button>
      )}
      </div>
      {kin && (
        <div className={styles.lines}>
          <Line kin={kin} lineage={lineage} nodeOf={nodeOf} onSelect={onSelect} />
          {firm && (
            <div>
              <h3>Without disputed links</h3>
              <Line kin={firm} lineage={lineage} nodeOf={nodeOf} onSelect={onSelect} />
            </div>
          )}
        </div>
      )}
    </section>
  )
}
