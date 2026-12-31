'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import SourceList from '@/components/SourceList'
import { shortName } from '@/lib/genealogy'
import { childrenOf, parentsOf, type Relative, type TreeEdge } from '@/lib/lineage'
import { CONFIDENCE_LABEL } from './confidence'
import styles from './FamilyView.module.scss'
import type { SlimLineage, SlimNode, StrainDetail } from './slim'
import { strainHref } from './useStrain'

interface Props {
  lineage: SlimLineage
  selected: SlimNode
  detail: StrainDetail | 'loading' | 'failed'
  onSelect: (id: string) => void
}

type SlimRelative = Relative<SlimNode, TreeEdge>

/** One strain with its parents and offspring. On phones this takes the place of the full drawing. */
export default function FamilyView({ lineage, selected, detail, onSelect }: Props) {
  const reduceMotion = useReducedMotion()
  const parents = parentsOf(lineage, selected.id)
  const children = childrenOf(lineage, selected.id)

  const list = (items: SlimRelative[], beyond: (id: string) => SlimRelative[], word: string) => (
    <ul>
      {items.map(({ node, edge }) => {
        const further = beyond(node.id)
        const sources = typeof detail === 'string' ? null : (detail.links[node.id] ?? [])
        return (
          <li key={node.id} data-confidence={edge.confidence}>
            <a
              href={strainHref(node.id, 'family')}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey) return
                event.preventDefault()
                onSelect(node.id)
              }}
            >
              {node.name}
            </a>
            {further.length > 0 && (
              <p>
                {word} {further.slice(0, 4).map((relative) => shortName(relative.node.name)).join(', ')}
                {further.length > 4 && ` and ${further.length - 4} more`}
              </p>
            )}
            <details>
              <summary>
                {CONFIDENCE_LABEL[edge.confidence]} link{sources && `, ${sources.length} ${sources.length === 1 ? 'source' : 'sources'}`}
              </summary>
              {sources ? <SourceList sources={sources} /> : <p>{detail === 'failed' ? 'The sources could not be loaded.' : 'Loading sources'}</p>}
            </details>
          </li>
        )
      })}
    </ul>
  )

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={selected.id}
        className={styles.view}
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={reduceMotion ? undefined : { opacity: 0 }}
        transition={{ duration: 0.16 }}
      >
        <div className={styles.parents}>
          <h3>Parents</h3>
          {parents.length > 0 ? (
            list(parents, (id) => parentsOf(lineage, id), 'From')
          ) : (
            <p className={styles.none}>{selected.kind === 'landrace' ? 'A landrace, so there is no recorded cross.' : 'No source names its parents.'}</p>
          )}
        </div>
        <p className={styles.self}>{selected.name}</p>
        <div className={styles.children}>
          <h3>Offspring</h3>
          {children.length > 0 ? (
            list(children, (id) => childrenOf(lineage, id), 'Led to')
          ) : (
            <p className={styles.none}>No sourced offspring.</p>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
