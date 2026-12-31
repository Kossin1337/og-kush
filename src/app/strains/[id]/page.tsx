import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { CSSProperties } from 'react'
import SourceList, { VERIFICATION_LABEL } from '@/components/SourceList'
import CompareWith from '@/components/strains/CompareWith'
import FamilyTree from '@/components/strains/FamilyTree'
import { MeasuredAmounts, RankedOrder } from '@/components/strains/TerpeneAmounts'
import TerpeneBar from '@/components/TerpeneBar'
import TerpeneStage from '@/components/TerpeneStage'
import { EVIDENCE_LABEL, EVIDENCE_ORDER, lineage, papers, strains, terpenes } from '@/lib/data'
import { childrenOf, parentsOf } from '@/lib/lineage'
import { mostSimilar, sameOrder } from '@/lib/similarity'
import { toRow } from '@/lib/strainFilters'
import {
  aromaOf,
  BASIS_LABEL,
  cannabinoidText,
  caveats,
  measurement,
  percentText,
  terpeneLabel,
  terpeneWeights,
} from '@/lib/strainTerpenes'
import { terpeneColor } from '@/lib/terpeneColors'
import type { Confidence, Source, Strain } from '@/lib/types'
import styles from './page.module.scss'

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false
export const generateStaticParams = () => strains.map(({ id }) => ({ id }))

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
const label = (id: string) => terpeneLabel(terpenes, id)
const strainById = (id: string) => strains.find((s) => s.id === id)

const uniqueSources = (sources: Source[]) => [
  ...new Map(sources.map((source) => [source.url, source] as const)).values(),
]

/** Width of the longest word in em, from the measured letter widths of the display face, so titles never break mid-word. */
const longestWord = (name: string) => {
  const width = (letter: string) => {
    if (/[mw]/i.test(letter)) return 1.36
    if (/[ijlI.,'()]/.test(letter)) return 0.52
    if (/[tf]/.test(letter)) return 0.75
    return /[A-Z#]/.test(letter) ? 1.02 : 0.92
  }
  return Math.max(...name.split(/\s/).map((word) => [...word].reduce((sum, letter) => sum + width(letter), 0)))
}

/** One factual sentence, used under the title and in search results. */
function summary(strain: Strain): string {
  const data = terpeneWeights(strain)
  const lead = data?.weights.slice(0, 3).map(({ id }) => label(id).toLowerCase()) ?? []
  if (!data || !lead[0]) return `No sourced terpene data for ${strain.name} yet.`
  if (data.ranked)
    return `${label(data.weights[0]!.id)} first${lead.length > 1 ? `, then ${lead.slice(1).join(', then ')}` : ''}. We know the order, not the amounts.`
  const n = strain.terpeneProfile?.n
  const rest = lead.slice(1).join(' and ')
  // "Results", because some sources do not say whether they tested several samples or one sample several times.
  const how = n === 1 ? 'One lab-tested sample.' : n ? `Averages of ${n} lab results.` : 'Lab-tested.'
  const tied = data.weights.filter(({ weight }) => weight === data.weights[0]?.weight)
  if (tied.length > 1)
    return `${capital(tied.map(({ id }) => label(id).toLowerCase()).join(' and '))} lead equally. ${how}`
  return `${label(data.weights[0]!.id)} leads${rest ? `, followed by ${rest}` : ''}. ${how}`
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const strain = strainById((await params).id)
  if (!strain) return {}
  return {
    title: `${strain.name}: terpenes, family tree and sources`,
    description: `${strain.name}. ${summary(strain)}`,
    alternates: { canonical: `/strains/${strain.id}` },
  }
}

const SUPPORT: Record<Confidence, string> = {
  documented: 'Documented',
  'widely-reported': 'Widely reported, not proven',
  disputed: 'Disputed between sources',
}

function Facts({ items }: { items: [string, string | null | undefined][] }) {
  return (
    <dl className={styles.facts}>
      {items.map(
        ([term, value]) =>
          value && (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{value}</dd>
            </div>
          ),
      )}
    </dl>
  )
}

/** Notes quote papers by address; make those addresses clickable. */
const linked = (text: string) =>
  text.split(/(https?:\/\/[^\s),]+[^\s),.])/).map((part, index) =>
    index % 2 ? (
      <a key={part} href={part}>
        {new URL(part).hostname.replace(/^www\./, '')}
      </a>
    ) : (
      part
    ),
  )

export default async function StrainPage({ params }: Props) {
  const { id } = await params
  const strain = strainById(id)
  if (!strain) notFound()

  const data = terpeneWeights(strain)
  const measured = measurement(strain)
  const profile = strain.terpeneProfile
  const main = data?.weights.slice(0, 3).map((weight) => weight.id) ?? []
  const node = lineage.nodes.find((entry) => entry.id === id)
  const hasFamily = parentsOf(lineage, id).length + childrenOf(lineage, id).length > 0
  const similar = mostSimilar(strain, strains)
  const twins = sameOrder(strain, strains)
  const row = toRow(strain, terpenes)
  const profilePapers = papers.filter((paper) => profile?.sourceIds.includes(paper.id))
  const open = [...profilePapers.flatMap((paper) => paper.limitations ?? []), ...caveats(strain.notes)]
  const profileSources = (profile?.sources ?? []).filter(
    ({ url, title }) => !profilePapers.some((paper) => paper.url === url || paper.title === title),
  )
  const { thc, cbd, sources: cannabinoidSources = [] } = strain.cannabinoids ?? {}
  const smellSources = strain.aromaSources ?? []
  const historySources = uniqueSources([
    ...(node?.sources ?? []),
    ...lineage.edges.filter((edge) => edge.child === id).flatMap((edge) => edge.sources),
  ])
  // Popular parents have dozens of offspring, each with its own sources, so those fold away.
  const offspringSources = uniqueSources(
    lineage.edges.filter((edge) => edge.parent === id).flatMap((edge) => edge.sources),
  ).filter(({ url }) => !historySources.some((source) => source.url === url))

  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Strains', item: '/strains' },
      { '@type': 'ListItem', position: 2, name: strain.name, item: `/strains/${id}` },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />
      <header className={styles.intro}>
        <div className={styles.title}>
          <h1 style={{ '--longest': longestWord(strain.name) } as CSSProperties}>{strain.name}</h1>
          {strain.aliases.length > 0 && <p>Also called {strain.aliases.join(', ')}</p>}
          <p className={styles.summary}>{summary(strain)}</p>
          <CompareWith id={id} />
        </div>
        {data && <TerpeneStage className={styles.form} seed={strain.id} {...data} />}
        {data && (
          <div className={styles.reading}>
            <h2>Reading the form</h2>
            {measured ? (
              <p>
                It stands for one gland of the plant, enlarged. Each colour is a terpene. The larger its share, the more
                cells it gets and the longer they grow. Pointed petals are monoterpenes; three-sided ones are the
                heavier sesquiterpenes.
              </p>
            ) : (
              <p>
                Open rings mean we know the order but not the amounts. Each terpene gets the same number of rings. The
                first in the ranking sits on top with the longest ones.
              </p>
            )}
            <ul>
              {row.terpenes.map(({ id: terpeneId, name, share }) => (
                <li key={terpeneId}>
                  <i
                    className={share === null ? styles.ring : undefined}
                    style={{ [share === null ? 'borderColor' : 'background']: terpeneColor(terpeneId) }}
                  />
                  {name}
                  {share !== null && <span>{percentText(share)}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </header>

      <section className={styles.section}>
        <div>
          <h2>{measured ? 'What the lab measured' : 'What is known about its terpenes'}</h2>
          {measured ? (
            <MeasuredAmounts data={measured} name={strain.name} />
          ) : data ? (
            <>
              <p>Highest first, as listed by the source. We have no full set of amounts, so none are shown.</p>
              <RankedOrder order={data.weights.map((weight) => weight.id)} />
            </>
          ) : (
            <p>We have not found a sourced terpene profile for this strain, so nothing is shown here.</p>
          )}
        </div>
        <aside>
          <Facts
            items={[
              ['Data', measured ? BASIS_LABEL[measured.basis] : data ? 'Order only' : 'None yet'],
              [
                'Lab results',
                measured
                  ? (measured.n?.toString() ?? 'Not stated in what we read')
                  : data && 'Not stated by the source',
              ],
              ['Method', measured && (measured.method ?? 'Not stated')],
              ['Unit', measured?.unit],
              ['Source status', profile && capital(VERIFICATION_LABEL[profile.verification])],
              ['THC', thc && cannabinoidText(thc)],
              ['CBD', cbd && cannabinoidText(cbd)],
              ['Shop label', capital(strain.type ?? 'none')],
            ]}
          />
          <p>
            Shop labels do not predict chemistry. <Link href="/strains#shop-labels">What studies found</Link>
          </p>
          {open.length > 0 && (
            <>
              <h3>Notes on this data</h3>
              <ul className={styles.caveats}>
                {open.map((sentence) => (
                  <li key={sentence}>{linked(sentence)}</li>
                ))}
              </ul>
            </>
          )}
        </aside>
      </section>

      {main.length > 0 && (
        <section className={styles.aromas}>
          <h2>Smell</h2>
          {strain.aromas && strain.aromas.length > 0 && (
            <div className={styles.described}>
              <p className={styles.smell}>{strain.aromas.join(', ')}</p>
              <p>
                How {strain.name} is described: an impression, not a measurement. Source:{' '}
                {smellSources.map((source, index) => (
                  <span key={source.url}>
                    {index > 0 && ', '}
                    <a href={source.url}>{source.title}</a>
                  </span>
                ))}
                .
              </p>
            </div>
          )}
          <h3>Its main terpenes on their own</h3>
          <p>
            What each terpene smells like when isolated, and the kinds of studies we list for it. None of it says what{' '}
            {strain.name} does.
          </p>
          <ul>
            {main.map((terpeneId) => {
              const terpene = terpenes.find((t) => t.id === terpeneId)
              const levels = EVIDENCE_ORDER.flatMap((level) => {
                const count = terpene?.evidence.filter((item) => item.evidenceLevel === level).length ?? 0
                return count ? [`${EVIDENCE_LABEL[level].toLowerCase()} ${count}`] : []
              })
              return (
                <li key={terpeneId}>
                  <h4>
                    <i style={{ background: terpeneColor(terpeneId) }} />
                    {terpene ? (
                      <Link href={`/terpenes/${terpeneId}`}>{terpene.name}</Link>
                    ) : (
                      `${label(terpeneId)}, form not stated`
                    )}
                  </h4>
                  <p className={styles.smell}>{aromaOf(terpenes, terpeneId).join(', ')}</p>
                  <div>
                    {terpene && terpene.alsoFoundIn.length > 0 && <p>Also in {terpene.alsoFoundIn.join(', ')}.</p>}
                    {terpene ? (
                      <p>
                        {levels.length > 0 ? `Findings we list: ${levels.join(', ')}.` : 'No sourced findings yet.'}
                      </p>
                    ) : (
                      <p>
                        The source does not say if this is <Link href="/terpenes/alpha-pinene">alpha-pinene</Link> or{' '}
                        <Link href="/terpenes/beta-pinene">beta-pinene</Link>. The words are the ones both share.
                      </p>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <section className={styles.history}>
        <h2>Where it comes from</h2>
        {node ? (
          <div className={styles.origin}>
            <p className={styles.story}>{node.story ?? 'No sourced story yet.'}</p>
            <Facts
              items={[
                [
                  'Place',
                  node.origin ? [node.origin.place, node.origin.country].filter(Boolean).join(', ') : 'Unknown',
                ],
                ['Era', node.era ?? 'Unknown'],
                ['Breeder', node.breeder ?? (node.kind === 'landrace' ? 'None, a landrace' : 'Unknown')],
                ['How sure', SUPPORT[node.confidence]],
              ]}
            />
          </div>
        ) : (
          <p>We have not found a sourced history for {strain.name} yet.</p>
        )}
        {node && hasFamily && (
          <>
            <FamilyTree lineage={lineage} node={node} name={strain.name} profiled={new Set(strains.map((s) => s.id))} />
            <p className={styles.map}>
              <Link href={`/history?strain=${id}#atlas`}>See {strain.name} on the history map</Link>
            </p>
          </>
        )}
      </section>

      {data && (
        <section className={styles.similar}>
          <h2>{measured ? 'Closest terpene profiles' : 'Same terpenes in the same order'}</h2>
          {measured ? (
            similar.length > 0 ? (
              <>
                <p>
                  The percentage is how much of the two profiles overlaps, counting only terpenes both labs tested for.
                  It compares chemistry, not effects. Samples vary a lot, so a gap of a few points means little.
                </p>
                <ul>
                  <li>
                    <strong>{strain.name}</strong>
                    <TerpeneBar segments={row.terpenes} />
                    <span />
                  </li>
                  {similar.map(({ strain: other, score }) => (
                    <li key={other.id}>
                      <Link href={`/strains/${other.id}`}>{other.name}</Link>
                      <TerpeneBar segments={toRow(other, terpenes).terpenes} />
                      <span>
                        <b>{percentText(score)}</b>
                        <Link
                          href={`/compare?a=${id}&b=${other.id}`}
                          aria-label={`Compare ${strain.name} with ${other.name}`}
                        >
                          Compare
                        </Link>
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p>No other strain here has numbers that can be compared fairly with these, so we give no score.</p>
            )
          ) : (
            <>
              <p>
                {twins.length > 0
                  ? 'Our sources list the same order for these strains. Without amounts nobody can say how close they really are, so there is no score.'
                  : 'No other strain in our data has this exact order. Without amounts we do not calculate how close two strains are.'}
              </p>
              {twins.length > 0 && (
                <p className={styles.twins}>
                  {twins.map((twin) => (
                    <Link key={twin.id} href={`/strains/${twin.id}`}>
                      {twin.name}
                    </Link>
                  ))}
                </p>
              )}
            </>
          )}
        </section>
      )}

      <section className={styles.sources}>
        <h2>Sources</h2>
        <div className={styles.groups}>
          <div>
            <h3>Terpenes</h3>
            {profilePapers.length > 0 && (
              <ul>
                {profilePapers.map((paper) => (
                  <li key={paper.id}>
                    <Link href={`/research/${paper.id}`}>{paper.title}</Link> ({VERIFICATION_LABEL[paper.verification]})
                  </li>
                ))}
              </ul>
            )}
            <SourceList sources={[...profileSources, ...(strain.dominantSources ?? [])]} />
            {!profilePapers.length && !profileSources.length && !strain.dominantSources?.length && <p>None yet.</p>}
          </div>
          {smellSources.length + cannabinoidSources.length > 0 && (
            <div>
              {smellSources.length > 0 && (
                <>
                  <h3>Smell</h3>
                  <SourceList sources={smellSources} />
                </>
              )}
              {cannabinoidSources.length > 0 && (
                <>
                  <h3>THC and CBD</h3>
                  <SourceList sources={cannabinoidSources} />
                </>
              )}
            </div>
          )}
          <div>
            <h3>History and family</h3>
            <SourceList sources={historySources} />
            {offspringSources.length > 0 && (
              <details>
                <summary>Sources for its offspring ({offspringSources.length})</summary>
                <SourceList sources={offspringSources} />
              </details>
            )}
            {historySources.length + offspringSources.length === 0 && <p>None yet.</p>}
          </div>
        </div>
      </section>
    </>
  )
}
