import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { CSSProperties, ReactNode } from 'react'
import SourceList, { VERIFICATION_LABEL } from '@/components/SourceList'
import BloomStage from '@/components/strains/BloomStage'
import CompareWith from '@/components/strains/CompareWith'
import FamilyTree from '@/components/strains/FamilyTree'
import { terpeneField } from '@/components/strains/field'
import { fitName } from '@/components/strains/nameSize'
import StrainCard from '@/components/strains/StrainCard'
import { MeasuredAmounts, RankedOrder, shortPercent } from '@/components/strains/TerpeneAmounts'
import { EVIDENCE_LABEL, EVIDENCE_ORDER, lineage, papers, strains, terpenes } from '@/lib/data'
import { childrenOf, parentsOf } from '@/lib/lineage'
import { mostSimilar, sameOrder } from '@/lib/similarity'
import { toCard } from '@/lib/strainCards'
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

/** One factual sentence, used under the title and in search results. */
function summary(strain: Strain): string {
  const data = terpeneWeights(strain)
  const lead = data?.weights.slice(0, 3).map(({ id }) => label(id).toLowerCase()) ?? []
  if (!data || !lead[0]) return `No sourced terpene data for ${strain.name} yet.`
  if (data.ranked)
    return `${label(data.weights[0]!.id)} first${lead.length > 1 ? `, then ${lead.slice(1).join(', then ')}` : ''}. We know the order, not the amounts.`
  const n = strain.terpeneProfile?.n
  const rest = lead.slice(1).join(' and ')
  const how = n === 1 ? 'One lab-tested sample.' : n ? `Averages of ${n} lab-tested samples.` : 'Lab-tested.'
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

const listed = new Intl.ListFormat('en-GB')

type Fact = [string, ReactNode]

function Facts({ items }: { items: Fact[] }) {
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

/** A closed drawer of sources that says how many it holds. */
function Drawer({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  if (count === 0) return null
  return (
    <details>
      <summary>
        {title} <span>{count}</span>
      </summary>
      <div>{children}</div>
    </details>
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
  const parents = parentsOf(lineage, id)
  const hasFamily = parents.length + childrenOf(lineage, id).length > 0
  const similar = mostSimilar(strain, strains)
  const twins = sameOrder(strain, strains)
  const { terpenes: segments } = toRow(strain, terpenes)
  const title = fitName(strain.name)
  const leading = new Map(strains.map((entry) => [entry.id, terpeneWeights(entry)?.weights[0]?.id ?? ''] as const))
  const mainWeight = data?.weights.slice(0, 3).map(({ weight }) => weight) ?? []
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

  const card = (other: Strain, badge?: ReactNode) => {
    const found = toCard(other, terpenes)
    return found && <StrainCard strain={found} badge={badge} />
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />
      <header className={styles.hero}>
        <h1 style={{ '--one': title.one, '--two': title.two } as CSSProperties}>
          {title.lines.map((line, index) => (
            <span key={line}>
              {index > 0 && ' '}
              {line}
            </span>
          ))}
        </h1>
        {data && <BloomStage id={id} data={data} className={`${styles.bloom} ${data.ranked ? styles.rings : ''}`} />}
        <div className={styles.legend}>
          <p>
            {summary(strain)}
            {strain.aliases.length > 0 && ` Also called ${listed.format(strain.aliases)}.`}
          </p>
          <ol data-ranked={measured ? undefined : ''}>
            {segments.map(({ id: terpeneId, name, share }, index) => {
              const color = terpeneColor(terpeneId)
              const inside = (
                <>
                  <b style={share === null ? undefined : ({ '--share': Math.sqrt(share) } as CSSProperties)}>
                    {share === null ? index + 1 : shortPercent(share)}
                  </b>
                  <i style={{ color }} data-ring={share === null ? '' : undefined} />
                  <span>{name}</span>
                </>
              )
              return (
                <li key={terpeneId}>
                  {terpenes.some((terpene) => terpene.id === terpeneId) ? (
                    <Link href={`/terpenes/${terpeneId}`}>{inside}</Link>
                  ) : (
                    <div>{inside}</div>
                  )}
                </li>
              )
            })}
          </ol>
          {data && (
            <details>
              <summary>How to read the bloom</summary>
              {measured ? (
                <p>
                  It stands for one gland of the plant, enlarged. Each colour is a terpene. The larger its share, the
                  more petals it gets and the longer they grow. Pointed petals are monoterpenes; three-sided ones are
                  the heavier sesquiterpenes.
                </p>
              ) : (
                <p>
                  Open rings mean we know the order but not the amounts. Each terpene gets the same number of rings. The
                  first in the ranking sits on top with the longest ones.
                </p>
              )}
            </details>
          )}
        </div>
      </header>

      <section className={styles.glance} aria-label="At a glance">
        <dl>
          <div style={main[0] ? terpeneField(main[0]) : undefined}>
            <dt>Smells</dt>
            <dd>
              <strong>{strain.aromas?.length ? listed.format(strain.aromas) : 'Not recorded'}</strong>
              <p>
                {strain.aromas?.length
                  ? 'As people describe it, not as a lab measured it.'
                  : 'We have no sourced description yet.'}
              </p>
            </dd>
          </div>
          <div>
            <dt>Shop label</dt>
            <dd>
              <strong>{capital(strain.type ?? 'none')}</strong>
              <p>
                Shop labels do not predict chemistry. <Link href="/strains#shop-labels">What studies found</Link>
              </p>
            </dd>
          </div>
          <div>
            <dt>Comes from</dt>
            <dd>
              {/* Our notes on where the map pin sits stay in the full facts further down. */}
              <strong>{node?.origin?.place.replace(/\s*\(.*$/, '') ?? 'Place unknown'}</strong>
              <p>{[node?.origin?.country, node?.era].filter(Boolean).join(', ') || 'No sourced place or date yet.'}</p>
            </dd>
          </div>
          <div>
            <dt>Parents</dt>
            <dd>
              {parents.length > 0 ? (
                <ul>
                  {parents.map(({ node: parent, edge }) => (
                    <li key={parent.id}>
                      <Link
                        href={leading.has(parent.id) ? `/strains/${parent.id}` : `/history?strain=${parent.id}#atlas`}
                      >
                        {leading.has(parent.id) && (
                          // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
                          <img src={`/blooms/${parent.id}.webp`} alt="" width={56} height={56} />
                        )}
                        {parent.name}
                      </Link>
                      {edge.confidence === 'disputed' && ' (disputed)'}
                    </li>
                  ))}
                </ul>
              ) : (
                <strong>{node?.kind === 'landrace' ? 'None, a landrace' : 'Unknown'}</strong>
              )}
            </dd>
          </div>
        </dl>
      </section>

      <section className={styles.measured}>
        <h2>{measured ? 'What the lab measured' : 'What is known about its terpenes'}</h2>
        <div>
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
          <h3>About this data</h3>
          <Facts
            items={[
              ['Kind', measured ? BASIS_LABEL[measured.basis] : data ? 'Order only' : 'None yet'],
              ['Samples', measured?.n],
              ['Method', measured && (measured.method ?? 'Not stated')],
              ['Unit', measured?.unit],
              ['Source status', profile && capital(VERIFICATION_LABEL[profile.verification])],
              ['THC', thc && cannabinoidText(thc)],
              ['CBD', cbd && cannabinoidText(cbd)],
            ]}
          />
          {open.length > 0 && (
            <ul className={styles.caveats}>
              {open.map((sentence) => (
                <li key={sentence}>{linked(sentence)}</li>
              ))}
            </ul>
          )}
        </aside>
      </section>

      {main.length > 0 && (
        <section className={styles.smell}>
          <header>
            <h2>{strain.aromas?.length ? `Smells ${listed.format(strain.aromas)}` : 'The smells inside'}</h2>
            <div>
              {strain.aromas && strain.aromas.length > 0 && (
                <p>
                  That is how {strain.name} is described: an impression, not a measurement. Source:{' '}
                  {smellSources.map((source, index) => (
                    <span key={source.url}>
                      {index > 0 && ', '}
                      <a href={source.url}>{source.title}</a>
                    </span>
                  ))}
                  .
                </p>
              )}
              <p>
                Below is what its main terpenes smell like when isolated, and the kinds of studies we list for them.
                None of it says what {strain.name} does.
              </p>
            </div>
          </header>
          <ul>
            {main.map((terpeneId, index) => {
              const terpene = terpenes.find((t) => t.id === terpeneId)
              const levels = EVIDENCE_ORDER.flatMap((level) => {
                const count = terpene?.evidence.filter((item) => item.evidenceLevel === level).length ?? 0
                return count ? [`${EVIDENCE_LABEL[level].toLowerCase()} ${count}`] : []
              })
              return (
                <li
                  key={terpeneId}
                  style={{ ...terpeneField(terpeneId), flexGrow: measured ? mainWeight[index]! / mainWeight[0]! : 1 }}
                >
                  <p className={styles.words}>{aromaOf(terpenes, terpeneId).join(', ')}</p>
                  <h3>
                    {terpene ? (
                      <Link href={`/terpenes/${terpeneId}`}>{terpene.name}</Link>
                    ) : (
                      `${label(terpeneId)}, form not stated`
                    )}
                  </h3>
                  {terpene && terpene.alsoFoundIn.length > 0 && <p>Also in {terpene.alsoFoundIn.join(', ')}.</p>}
                  {terpene ? (
                    <p>{levels.length > 0 ? `Findings we list: ${levels.join(', ')}.` : 'No sourced findings yet.'}</p>
                  ) : (
                    <p>
                      The source does not say if this is <Link href="/terpenes/alpha-pinene">alpha-pinene</Link> or{' '}
                      <Link href="/terpenes/beta-pinene">beta-pinene</Link>. The words are the ones both share.
                    </p>
                  )}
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
            <FamilyTree lineage={lineage} node={node} name={strain.name} leading={leading} />
            <Link className={styles.button} href={`/history?strain=${id}#atlas`}>
              See {strain.name} on the history map
            </Link>
          </>
        )}
      </section>

      {data && (
        <section className={styles.similar}>
          <header>
            <h2>
              {similar.length > 0
                ? 'Closest terpene profiles'
                : twins.length > 0
                  ? 'Same terpenes, same order'
                  : 'Compare it with another'}
            </h2>
            <p>
              {measured
                ? similar.length > 0
                  ? 'The percentage is how much of the two profiles overlaps, counting only terpenes both labs tested for. It compares chemistry, not effects. Samples vary a lot, so a gap of a few points means little.'
                  : 'No other strain here has numbers that can be compared fairly with these, so we give no score.'
                : twins.length > 0
                  ? 'Our sources list the same order for these strains. Without amounts nobody can say how close they really are, so there is no score.'
                  : 'No other strain in our data has this exact order. Without amounts we do not calculate how close two strains are.'}
            </p>
            <CompareWith id={id} />
          </header>
          {similar.length > 0 && (
            <ul>
              {similar.map(({ strain: other, score }) => (
                <li key={other.id}>
                  {card(other, `${percentText(score)} overlap`)}
                  <Link
                    href={`/compare?a=${id}&b=${other.id}`}
                    aria-label={`Compare ${strain.name} with ${other.name}`}
                  >
                    Compare
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {!measured && twins.length > 0 && (
            <ul>
              {twins.map((twin) => (
                <li key={twin.id}>{card(twin)}</li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section className={styles.sources}>
        <h2>Sources</h2>
        <div>
          <Drawer
            title="Terpenes"
            count={profilePapers.length + profileSources.length + (strain.dominantSources?.length ?? 0)}
          >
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
          </Drawer>
          <Drawer title="Smell" count={smellSources.length}>
            <SourceList sources={smellSources} />
          </Drawer>
          <Drawer title="THC and CBD" count={cannabinoidSources.length}>
            <SourceList sources={cannabinoidSources} />
          </Drawer>
          <Drawer title="History and family" count={historySources.length}>
            <SourceList sources={historySources} />
          </Drawer>
          <Drawer title="Its offspring" count={offspringSources.length}>
            <SourceList sources={offspringSources} />
          </Drawer>
        </div>
      </section>
    </>
  )
}
