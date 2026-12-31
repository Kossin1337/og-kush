import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import SourceList, { VERIFICATION_LABEL } from '@/components/SourceList'
import TerpeneStage from '@/components/TerpeneStage'
import { lineage, papers, strains, terpeneName, terpenes } from '@/lib/data'
import { childrenOf, parentsOf, type Relative } from '@/lib/lineage'
import { terpeneWeights } from '@/lib/strainTerpenes'
import { terpeneColor } from '@/lib/terpeneColors'
import page from '@/styles/page.module.scss'
import styles from './page.module.scss'

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false
export const generateStaticParams = () => strains.map(({ id }) => ({ id }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const strain = strains.find((s) => s.id === id)
  return { title: strain?.name, description: strain && `${strain.name}: terpenes, family tree and sources.` }
}

function Relatives({ title, items }: { title: string; items: Relative[] }) {
  if (items.length === 0) return null
  return (
    <div>
      <h3>{title}</h3>
      <ul className={styles.relatives}>
        {items.map(({ node, edge }) => (
          <li key={node.id}>
            <Link href={`/history?strain=${node.id}`}>{node.name}</Link>
            {edge.confidence === 'disputed' && ' (disputed)'}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default async function StrainPage({ params }: Props) {
  const { id } = await params
  const strain = strains.find((s) => s.id === id)
  if (!strain) notFound()

  const data = terpeneWeights(strain)
  const profile = strain.terpeneProfile
  const profilePapers = papers.filter((paper) => profile?.sourceIds.includes(paper.id))
  const parents = parentsOf(lineage, id)
  const children = childrenOf(lineage, id)

  return (
    <>
      <header className={styles.intro}>
        <div>
          <h1>{strain.name}</h1>
          {strain.aliases.length > 0 && <p>Also called {strain.aliases.join(', ')}</p>}
        </div>
        {data && <TerpeneStage className={styles.form} seed={strain.id} {...data} />}
      </header>
      <div className={`${page.body} ${styles.columns}`}>
        <section>
          <h2>Terpenes</h2>
          {data ? (
            <>
              <p>
                {data.ranked
                  ? 'Listed from most to least abundant. The source gives no amounts.'
                  : `Measured in ${profile?.unit}${profile?.n ? `, ${profile.n} samples` : ''}.`}
              </p>
              <ol className={styles.terpenes}>
                {data.weights.map(({ id: terpeneId, weight }) => (
                  <li key={terpeneId}>
                    <span className={styles.swatch} style={{ background: terpeneColor(terpeneId) }} />
                    {terpenes.some((t) => t.id === terpeneId) ? (
                      <Link href={`/terpenes#${terpeneId}`}>{terpeneName(terpeneId)}</Link>
                    ) : (
                      terpeneName(terpeneId)
                    )}
                    {!data.ranked && <span className={styles.amount}>{weight}</span>}
                  </li>
                ))}
              </ol>
              {profile && <p className={page.muted}>Source status: {VERIFICATION_LABEL[profile.verification]}.</p>}
            </>
          ) : (
            <p>We have not found a sourced terpene profile for this strain, so nothing is shown here.</p>
          )}
          {strain.notes && <p>{strain.notes}</p>}
          <SourceList sources={strain.dominantSources ?? []} />
          <ul className={page.sources}>
            {profilePapers.map((paper) => (
              <li key={paper.id}>
                <Link href={`/research#${paper.id}`}>{paper.title}</Link>
              </li>
            ))}
          </ul>
        </section>
        {(parents.length > 0 || children.length > 0) && (
          <section>
            <h2>Family</h2>
            <Relatives title="Parents" items={parents} />
            <Relatives title="Offspring" items={children} />
          </section>
        )}
      </div>
    </>
  )
}
