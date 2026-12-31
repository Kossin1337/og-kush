import type { Metadata } from 'next'
import Link from 'next/link'
import { CONFIDENCE_LABEL, LINK_MEANING } from '@/components/history/confidence'
import SourceList from '@/components/SourceList'
import { lineage } from '@/lib/data'
import { childrenOf, parentsOf, type Relative } from '@/lib/lineage'
import page from '@/styles/page.module.scss'
import styles from './page.module.scss'

export const metadata: Metadata = {
  title: 'Strain history as text',
  description: 'Every strain in the family tree as plain text: place, date, story, parents, offspring and sources.',
}

const said = (confidence: Relative['edge']['confidence']) => CONFIDENCE_LABEL[confidence].toLowerCase()

function Links({ title, items }: { title: string; items: Relative[] }) {
  if (items.length === 0) return null
  return (
    <p>
      {title}:{' '}
      {items.map(({ node, edge }, i) => (
        <span key={node.id}>
          {i > 0 && ', '}
          <a href={`#${node.id}`}>{node.name}</a> ({said(edge.confidence)})
        </span>
      ))}
      .
    </p>
  )
}

/** Everything the map and the family tree show, for reading, searching and printing. */
export default function HistoryTextPage() {
  const groups = [
    { kind: 'landrace', title: 'Landraces' },
    { kind: 'cultivar', title: 'Cultivars' },
  ] as const
  return (
    <>
      <header className={styles.intro}>
        <h1>Strain history as text</h1>
        <p>
          All {lineage.nodes.length} strains and {lineage.edges.length} links, with their sources.{' '}
          <Link href="/history">Back to the map and family tree</Link>
        </p>
        <p>{LINK_MEANING}</p>
      </header>
      {groups.map(({ kind, title }) => (
        <section key={kind} className={page.body} aria-labelledby={kind}>
          <h2 id={kind}>{title}</h2>
          <ul className={styles.list}>
            {lineage.nodes
              .filter((node) => node.kind === kind)
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((node) => (
                <li key={node.id} id={node.id}>
                  <h3>{node.name}</h3>
                  <p>
                    {[node.origin?.place, node.origin?.country].filter(Boolean).join(', ') || 'Place unknown'}.{' '}
                    {node.era ? `Dated ${node.era}.` : 'Date unknown.'} {node.breeder && `Credited to ${node.breeder}. `}
                    Origin story: {said(node.confidence)}.
                  </p>
                  {node.story && <p>{node.story}</p>}
                  <Links title="Parents" items={parentsOf(lineage, node.id)} />
                  <Links title="Offspring" items={childrenOf(lineage, node.id)} />
                  <SourceList sources={node.sources} />
                </li>
              ))}
          </ul>
        </section>
      ))}
    </>
  )
}
