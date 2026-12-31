import Link from 'next/link'
import { childrenOf, parentsOf, type Relative } from '@/lib/lineage'
import type { Confidence, Lineage, LineageNode } from '@/lib/types'
import styles from './FamilyTree.module.scss'

const CONFIDENCE: Record<Confidence, string> = {
  documented: 'documented',
  'widely-reported': 'widely reported',
  disputed: 'disputed',
}
const BY_CONFIDENCE = Object.keys(CONFIDENCE) as Confidence[]
const MAX_CHILDREN = 6
const listed = new Intl.ListFormat('en-GB')

const sorted = (relatives: Relative[]) =>
  [...relatives].sort(
    (a, b) =>
      BY_CONFIDENCE.indexOf(a.edge.confidence) - BY_CONFIDENCE.indexOf(b.edge.confidence) ||
      a.node.name.localeCompare(b.node.name),
  )

interface Props {
  lineage: Lineage
  node: LineageNode
  /** The strain's name on this site; lineage sources may use a longer one. */
  name: string
  /** Ids that have a strain page; the others open on the history map. */
  profiled: Set<string>
}

/** Parents with their own parents on the left, offspring on the right. The line style repeats the written confidence. */
export default function FamilyTree({ lineage, node, name, profiled }: Props) {
  const parents = sorted(parentsOf(lineage, node.id))
  const children = sorted(childrenOf(lineage, node.id))
  const hidden = children.length - MAX_CHILDREN

  const branch = ({ node: relative, edge }: Relative, withParents: boolean) => {
    const grandparents = withParents ? sorted(parentsOf(lineage, relative.id)) : []
    return (
      <li key={relative.id} data-confidence={edge.confidence}>
        <Link href={profiled.has(relative.id) ? `/strains/${relative.id}` : `/history?strain=${relative.id}#atlas`}>
          {relative.name}
        </Link>
        <small>{CONFIDENCE[edge.confidence]}</small>
        {grandparents.length > 0 && (
          <small className={styles.from}>
            from{' '}
            {listed.format(
              grandparents.map(({ node: g, edge: e }) =>
                e.confidence === 'disputed' ? `${g.name} (disputed)` : g.name,
              ),
            )}
          </small>
        )}
      </li>
    )
  }

  return (
    <div className={styles.tree}>
      <div className={styles.parents}>
        <h3>Parents</h3>
        {parents.length > 0 ? (
          <ul>{parents.map((parent) => branch(parent, true))}</ul>
        ) : (
          <p>{node.kind === 'landrace' ? 'A landrace: no recorded cross.' : 'No sourced parents.'}</p>
        )}
      </div>
      <p className={styles.self}>{name}</p>
      <div className={styles.children}>
        <h3>Offspring</h3>
        {children.length > 0 ? (
          <ul>{children.slice(0, MAX_CHILDREN).map((child) => branch(child, false))}</ul>
        ) : (
          <p>None in our data.</p>
        )}
        {hidden > 0 && (
          <p>
            <Link href={`/history?strain=${node.id}#atlas`}>{hidden} more on the history page</Link>
          </p>
        )}
      </div>
    </div>
  )
}
