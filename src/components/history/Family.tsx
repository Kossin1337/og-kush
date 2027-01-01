'use client'

import { useMemo, useState, type ReactNode } from 'react'
import { shortName, type GraphLayout } from '@/lib/genealogy'
import Combine from './Combine'
import styles from './Family.module.scss'
import FamilyGraph from './FamilyGraph'
import FamilyView from './FamilyView'
import HistoryNav from './HistoryNav'
import Meaning from './Meaning'
import PathFinder from './PathFinder'
import type { SlimLineage, SlimProfile, StrainDetail } from './slim'
import StrainPicker from './StrainPicker'
import TextTree from './TextTree'
import { useDetail } from './useDetail'
import { useStrain } from './useStrain'

interface Props {
  lineage: SlimLineage
  /** Story and sources of the strain in the address. */
  firstDetail: StrainDetail
  layout: GraphLayout
  /** Measured terpenes, by strain id. */
  profiles: Record<string, SlimProfile>
  terpeneNames: Record<string, string>
  /** The page heading. */
  children: ReactNode
}

/** Steps of the trail that are shown. */
const TRAIL = 5

export default function Family({ lineage, firstDetail, layout, profiles, terpeneNames, children }: Props) {
  const ids = useMemo(() => lineage.nodes.map(({ id }) => id), [lineage])
  const [selectedId, select] = useStrain(ids)
  const [path, setPath] = useState<Set<string> | null>(null)
  const detail = useDetail(selectedId, firstDetail)
  /** The strains walked through to get here, oldest first. */
  const [walked, setWalked] = useState<string[]>([])
  // Stepping back, by the browser or along the trail itself, shortens it.
  const trail = walked.includes(selectedId) ? walked.slice(0, walked.indexOf(selectedId)) : walked
  const choose = (id: string) => {
    setPath(null)
    if (id === selectedId) return
    setWalked([...trail, selectedId].slice(-TRAIL))
    select(id)
  }

  const selected = lineage.nodes.find(({ id }) => id === selectedId)
  if (!selected) return null

  return (
    <>
      <div className={styles.family}>
        <div className={styles.top}>
          <HistoryNav current="/history/family" strain={selectedId} />
          <div className={styles.head}>
            {children}
            <StrainPicker label="Find a strain" page="family" nodes={lineage.nodes} value={selectedId} onChange={choose} />
          </div>
        </div>
        <FamilyView lineage={lineage} selected={selected} detail={detail} trail={trail} onSelect={choose} />
        <div className={styles.meaning}>
          <Meaning open />
        </div>
        <section id="family-tree" className={styles.tree} aria-labelledby="tree-title">
          <h2 id="tree-title">
            {shortName(selected.name)} among all {lineage.nodes.length} strains
          </h2>
          <ul className={styles.legend}>
            <li data-mark="ancestor">Ancestors</li>
            <li data-mark="descendant">Descendants</li>
            <li data-line="documented">Documented</li>
            <li data-line="widely-reported">Widely reported</li>
            <li data-line="disputed">Disputed</li>
            <li data-line="faint">No source opened yet</li>
            <li data-mark="landrace">Landrace</li>
            <li data-mark="hollow">Hollow: its origin is disputed</li>
          </ul>
          <FamilyGraph lineage={lineage} layout={layout} selectedId={selectedId} onSelect={choose} path={path} />
        </section>
      </div>
      <Combine lineage={lineage} selectedId={selectedId} profiles={profiles} terpeneNames={terpeneNames} />
      <PathFinder lineage={lineage} selectedId={selectedId} onSelect={choose} onShow={setPath} />
      <TextTree lineage={lineage} />
    </>
  )
}
