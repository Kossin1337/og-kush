import Link from 'next/link'
import Bloom from './Bloom'
import styles from './Entries.module.scss'
import type { SlimLineage } from './slim'

interface Props {
  lineage: SlimLineage
  /** How many strains have a pin. */
  located: number
}

const MAP_FACES = ['durban-poison', 'haze', 'northern-lights']
const TREE_FACES = ['chemdog', 'sour-diesel', 'og-kush']

/** The two ways on from the story: every strain on the map, and the family tree. */
export default function Entries({ lineage, located }: Props) {
  const faces = (ids: string[]) => (
    <span className={styles.faces} aria-hidden="true">
      {ids
        .flatMap((id) => lineage.nodes.find((node) => node.id === id && node.lead) ?? [])
        .map((node) => (
          <Bloom key={node.id} strain={node} width={256} eager />
        ))}
    </span>
  )
  return (
    <ul className={styles.entries}>
      <li>
        <Link href="/history/map">
          {faces(MAP_FACES)}
          <strong>Strain map</strong>
          <span>See where {located} of {lineage.nodes.length} names come from</span>
        </Link>
      </li>
      <li>
        <Link href="/history/family">
          {faces(TREE_FACES)}
          <strong>Family tree</strong>
          <span>Find the parents and offspring of all {lineage.nodes.length} names</span>
        </Link>
      </li>
    </ul>
  )
}
