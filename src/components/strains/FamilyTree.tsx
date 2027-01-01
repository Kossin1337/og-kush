import { plainName } from '@/lib/genealogy'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import { childrenOf, parentsOf, type Relative } from '@/lib/lineage'
import { terpeneColor } from '@/lib/terpeneColors'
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
  /** Leading terpene of every strain that has a page. The others open on the history map. */
  leading: ReadonlyMap<string, string>
}

/** Parents with their own parents on the left, offspring on the right. The line style repeats the written confidence. */
export default function FamilyTree({ lineage, node, name, leading }: Props) {
  const parents = sorted(parentsOf(lineage, node.id))
  // Offspring with a page of their own come first, so what is left out has less to show.
  const children = sorted(childrenOf(lineage, node.id)).sort(
    (a, b) => Number(leading.has(b.node.id)) - Number(leading.has(a.node.id)),
  )
  const hidden = children.length - MAX_CHILDREN

  const picture = ({ id, name: title }: Pick<LineageNode, 'id' | 'name'>) => {
    const lead = leading.get(id)
    return lead === undefined ? (
      <span className={styles.picture} data-plain="" aria-hidden="true">
        {title.charAt(0)}
      </span>
    ) : (
      <span className={styles.picture} style={{ '--lead': terpeneColor(lead) } as CSSProperties}>
        {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
        <img src={`/blooms/${id}.webp`} alt="" width={440} height={440} loading="lazy" />
      </span>
    )
  }

  const branch = ({ node: relative, edge }: Relative, withParents: boolean) => {
    const grandparents = withParents ? sorted(parentsOf(lineage, relative.id)) : []
    return (
      <li key={relative.id} data-confidence={edge.confidence}>
        {picture(relative)}
        <div>
          <Link href={leading.has(relative.id) ? `/strains/${relative.id}` : `/history/map?strain=${relative.id}`}>
            {plainName(relative.name)}
          </Link>
          <p>
            {CONFIDENCE[edge.confidence]}
            {grandparents.length > 0 &&
              `, from ${listed.format(
                grandparents.map(({ node: g, edge: e }) =>
                  e.confidence === 'disputed' ? `${plainName(g.name)} (disputed)` : plainName(g.name),
                ),
              )}`}
          </p>
        </div>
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
      <div className={styles.self}>
        {picture(node)}
        <strong>{name}</strong>
      </div>
      <div className={styles.children}>
        <h3>Offspring</h3>
        {children.length > 0 ? (
          <ul>{children.slice(0, MAX_CHILDREN).map((child) => branch(child, false))}</ul>
        ) : (
          <p>None in our data.</p>
        )}
        {hidden > 0 && (
          <p className={styles.rest}>
            <Link href={`/history/family?strain=${node.id}`}>{hidden} more on the history page</Link>
          </p>
        )}
      </div>
    </div>
  )
}
