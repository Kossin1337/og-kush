import Link from 'next/link'
import { parentsOf } from '@/lib/lineage'
import { CHECK_LABEL } from './check'
import { CONFIDENCE_LABEL } from './confidence'
import type { SlimLineage } from './slim'
import styles from './TextTree.module.scss'

const GROUPS = [
  { kind: 'landrace', title: 'Landraces' },
  { kind: 'cultivar', title: 'Cultivars' },
] as const

/** What the map and the drawing show, as text. Stories and sources are on the full text page. */
export default function TextTree({ lineage }: { lineage: SlimLineage }) {
  return (
    <section className={styles.text} aria-labelledby="text-title">
      <h2 id="text-title">The same tree as text</h2>
      <p>
        {lineage.nodes.length} strains and {lineage.edges.length} links.{' '}
        <Link href="/history/text">Read the full version with stories and sources</Link>
      </p>
      {GROUPS.map(({ kind, title }) => {
        const nodes = lineage.nodes.filter((node) => node.kind === kind).sort((a, b) => a.name.localeCompare(b.name))
        return (
          <details key={kind}>
            <summary>
              {title} ({nodes.length})
            </summary>
            <ul className={styles.list}>
              {nodes.map(({ id, name, place, country, era }) => {
                const parents = parentsOf(lineage, id)
                return (
                  <li key={id}>
                    <b>{name}</b>. {[place, country].filter(Boolean).join(', ') || 'Place unknown'}. {era ? `Dated ${era}` : 'Date unknown'}.
                    {parents.length > 0 &&
                      ` Parents: ${parents.map(({ node, edge }) => `${node.name} (${[CONFIDENCE_LABEL[edge.confidence], edge.check && CHECK_LABEL[edge.check]].filter(Boolean).join(', ').toLowerCase()})`).join(', ')}.`}
                  </li>
                )
              })}
            </ul>
          </details>
        )
      })}
    </section>
  )
}
