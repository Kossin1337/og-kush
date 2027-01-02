import { plainName } from '@/lib/genealogy'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { CSSProperties, ReactNode } from 'react'
import SourceList, { VERIFICATION_LABEL } from '@/components/SourceList'
import { mixStrains } from '@/components/mix/data'
import CompareWith from '@/components/strains/CompareWith'
import FamilyTree from '@/components/strains/FamilyTree'
import EvidenceChips from '@/components/strains/EvidenceChips'
import { distinctCaveats, HISTORY_SUPPORT, otherNames, shortName } from '@/components/strains/facts'
import OtherLabs from '@/components/strains/OtherLabs'
import { terpeneField } from '@/components/strains/field'
import { fitName, widthOf } from '@/components/strains/nameSize'
import HeroBloom from '@/components/strains/petals/HeroBloom'
import HeroShares from '@/components/strains/petals/HeroShares'
import PetalFall from '@/components/strains/petals/PetalFall'
import StrainResearch from '@/components/strains/research/StrainResearch'
import { researchFor } from '@/components/strains/research/studies'
import { sharedTop } from '@/components/strains/shared'
import StrainCard from '@/components/strains/StrainCard'
import { MeasuredAmounts, RankedOrder } from '@/components/strains/TerpeneAmounts'
import { lineage, papers, strains, terpenes } from '@/lib/data'
import { childrenOf, parentsOf } from '@/lib/lineage'
import { acidOnly, potencyNotes, potencyOf, ratioOf, repeatsTests, testedText, testLines } from '@/lib/potency'
import { mostSimilar } from '@/lib/similarity'
import { evidenceOf, readWithCare, UNCHECKED } from '@/lib/strainEvidence'
import { toCard } from '@/lib/strainCards'
import { toRow } from '@/lib/strainFilters'
import {
  aromaOf,
  BASIS_LABEL,
  caveats,
  measurement,
  percentText,
  terpeneLabel,
  terpeneWeights,
} from '@/lib/strainTerpenes'
import type { Source, Strain } from '@/lib/types'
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

  // The full name stands in the title. After that the short one is enough.
  const name = shortName(strain.name)
  const data = terpeneWeights(strain)
  const measured = measurement(strain)
  const profile = strain.terpeneProfile
  const main = data?.weights.slice(0, 3).map((weight) => weight.id) ?? []
  const research = researchFor(main)
  const node = lineage.nodes.find((entry) => entry.id === id)
  const parents = parentsOf(lineage, id)
  const hasFamily = parents.length + childrenOf(lineage, id).length > 0
  const similar = mostSimilar(strain, strains)
  const shared = similar.length > 0 ? [] : sharedTop(strain, strains)
  const { terpenes: segments } = toRow(strain, terpenes)
  const title = fitName(strain.name)
  // An order without amounts always makes the same bloom, which the bloom's own labels say.
  const orderOf = (entry: Strain) => (entry.terpeneProfile ? '' : (entry.dominantTerpenes ?? []).join())
  const twins = strains
    .filter((entry) => data?.ranked && entry.id !== id && orderOf(entry) === orderOf(strain))
    .map((entry) => shortName(entry.name))
  const leading = new Map(strains.map((entry) => [entry.id, terpeneWeights(entry)?.weights[0]?.id ?? ''] as const))
  const mainWeight = data?.weights.slice(0, 3).map(({ weight }) => weight) ?? []
  const profilePapers = papers.filter((paper) => profile?.sourceIds.includes(paper.id))
  // What was noted about this strain comes before what the study says about all of its strains.
  const open = distinctCaveats([
    ...caveats(strain.notes).filter((sentence) => !repeatsTests(id, sentence)),
    ...profilePapers.flatMap(({ limitations, interests }) => [limitations ?? [], interests ?? []].flat()),
  ])
  const profileSources = (profile?.sources ?? []).filter(
    ({ url, title }) => !profilePapers.some((paper) => paper.url === url || paper.title === title),
  )
  const cannabinoidSources = strain.cannabinoids?.sources ?? []
  const potency = potencyOf(strain)
  const { inRange, apart } = testLines(strain)
  // Some labs published only the acids. Those are not THC, and the page says so instead of showing nothing.
  const acids = acidOnly(strain)
  const ratio = ratioOf(id)
  const aliases = otherNames(strain)
  const onMap = node?.origin?.lat != null
  const samples = measured?.n ?? null
  const averaged = samples !== null && samples > 1
  const evidence = evidenceOf(strain).filter(({ weak }) => weak || !averaged)
  const tentative = profilePapers.some(({ limitations }) => /identified tentatively/i.test(limitations ?? ''))
  const care = readWithCare(strain)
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
    return found && <StrainCard strain={found} badge={badge} evidence={evidenceOf(other)} />
  }

  const hero = (
    <header className={styles.hero}>
      <h1 style={{ '--one': title.one, '--two': title.two } as CSSProperties}>
        {title.lines.map((line, index) => (
          <span key={line}>
            {index > 0 && ' '}
            {line}
          </span>
        ))}
      </h1>
      {data && <HeroBloom id={id} name={strain.name} data={data} listed={segments} twins={twins} className={styles.bloom} />}
      <div className={styles.legend}>
        {aliases.length > 0 && <p>Also called {listed.format(aliases)}.</p>}
        {/fibre-type hemp/.test(strain.notes ?? '') && <p>A hemp variety grown for fibre, with hardly any THC.</p>}
        {ratio && (
          <div className={styles.ratio}>
            <p>
              CBD to THC <strong>{ratio.text}</strong>
            </p>
            <p>
              <b>Reported</b> {ratio.by} <a href={ratio.url}>{ratio.study}</a>
            </p>
            {/* Both sources are known from search results only. */}
            <EvidenceChips evidence={[{ text: UNCHECKED, weak: true }]} />
          </div>
        )}
        {data && (
          <div className={styles.inside}>
            <p>
              {measured
                ? averaged
                  ? `Its terpenes, averaged over ${samples} lab-tested samples:`
                  : 'Its terpenes, as measured in a lab:'
                : 'Its terpenes, in the order our source gives. We have no amounts:'}
            </p>
            {evidence.length > 0 && (
              <div className={styles.evidence}>
                <EvidenceChips evidence={evidence} />
              </div>
            )}
            {care && (
              <p className={styles.care}>
                {care}
                {tentative && ' The lab identified the compounds only tentatively.'}
              </p>
            )}
            <HeroShares
              listed={segments.map((segment) => ({
                ...segment,
                hasPage: terpenes.some((terpene) => terpene.id === segment.id),
              }))}
            />
          </div>
        )}
        {potency.length + acids.length > 0 && (
          <details className={styles.potency}>
            <summary>
              {potency.map(({ key, name, amount, unit }) => (
                <span key={key}>
                  {name} <strong>{amount}</strong> {unit}
                </span>
              ))}
              {acids.map(({ name: acid, amount }) => (
                <span key={acid}>
                  {acid} <strong>{amount}</strong> by weight
                </span>
              ))}
              <small>{acids.length > 0 ? 'The acid form. Our source gives no THC.' : capital(testedText(strain))}</small>
            </summary>
            {inRange.length > 0 && (
              <ul>
                {inRange.map((line) => (
                  <li key={line.url}>
                    <b>{line.amount}</b> {line.what}. <a href={line.url}>{line.study}</a>
                  </li>
                ))}
              </ul>
            )}
            {apart.length > 0 && (
              <>
                {potency.length > 0 && <p>Other figures, kept out of the numbers above:</p>}
                <ul>
                  {apart.map((line) => (
                    <li key={line.url + line.amount}>
                      <b>{line.amount}</b> {line.what}. {line.why} <a href={line.url}>{line.study}</a>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {potencyNotes(strain).map((note) => (
              <p key={note}>{note}</p>
            ))}
          </details>
        )}
      </div>
    </header>
  )

  const chart = (
    <section id="terpenes" className={styles.measured}>
      <h2>{measured ? 'What the lab measured' : 'What is known about its terpenes'}</h2>
      <div>
        {measured ? (
          <MeasuredAmounts data={measured} name={name} />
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
  )

  // Only what is known. The history section further down says what is not.
  const place = node?.origin?.place.replace(/\s*\(.*$/, '')
  const when = [node?.origin?.country, node?.era].filter(Boolean).join(', ')
  const tiles = [
    strain.aromas && strain.aromas.length > 0 && (
      <div key="smell" data-tile="smell" style={main[0] ? terpeneField(main[0]) : undefined}>
        <dt>Smells</dt>
        <dd>
          <span className={styles.smells} aria-hidden="true">
            {strain.aromas.slice(0, 4).map((word) => (
              // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
              <img key={word} src={`/smells/${word}.webp`} alt="" width={200} height={200} loading="lazy" />
            ))}
          </span>
          <strong>{listed.format(strain.aromas)}</strong>
          <p>As people describe it, not as a lab measured it.</p>
        </dd>
      </div>
    ),
    strain.type && (
      <div key="label">
        <dt>Shop label</dt>
        <dd>
          <strong>{capital(strain.type)}</strong>
          <p>
            Shop labels do not predict chemistry. <Link href="/strains#shop-labels">What studies found</Link>
          </p>
        </dd>
      </div>
    ),
    (place || when) && (
      <div key="origin" data-tile="origin">
        <dt>{place ? 'Comes from' : 'First seen'}</dt>
        <dd>
          {/* Our notes on where the map pin sits stay in the full facts further down. */}
          <strong>{place ?? when}</strong>
          {place && when && <p>{when}</p>}
        </dd>
      </div>
    ),
    (parents.length > 0 || node?.kind === 'landrace') && (
      <div key="parents" data-tile="parents">
        <dt>Parents</dt>
        <dd>
          {parents.length > 0 ? (
                <ul>
                  {parents.map(({ node: parent, edge }) => (
                    <li key={parent.id}>
                      <Link
                        href={leading.has(parent.id) ? `/strains/${parent.id}` : `/history/map?strain=${parent.id}`}
                      >
                        {leading.has(parent.id) && (
                          // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
                          <img src={`/blooms/${parent.id}.webp`} alt="" width={56} height={56} />
                        )}
                        {plainName(parent.name)}
                      </Link>
                      {edge.confidence === 'disputed' && ' (disputed)'}
                    </li>
                  ))}
                </ul>
          ) : (
            <strong>None, a landrace</strong>
          )}
        </dd>
      </div>
    ),
  ].filter(Boolean)

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />
      {data ? (
        <PetalFall id={id} data={data}>
          {hero}
          {chart}
        </PetalFall>
      ) : (
        <>
          {hero}
          {chart}
        </>
      )}

      <OtherLabs strain={strain} />

      {tiles.length > 0 && (
        <section className={styles.glance} aria-label="At a glance">
          <dl>{tiles}</dl>
        </section>
      )}

      {main.length > 0 && (
        <section className={styles.smell}>
          <header>
            <h2>The smells inside</h2>
            <div>
              {strain.aromas && strain.aromas.length > 0 && (
                <p>
                  {name} is described as {listed.format(strain.aromas)}. Source:{' '}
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
                Below is what its main terpenes smell like when isolated. This is chemistry: none of it says what{' '}
                {name} does.
              </p>
            </div>
          </header>
          <ul>
            {main.map((terpeneId, index) => {
              const terpene = terpenes.find((t) => t.id === terpeneId)
              return (
                <li
                  key={terpeneId}
                  style={{ ...terpeneField(terpeneId), '--part': measured ? mainWeight[index]! / mainWeight[0]! : 1 } as CSSProperties}
                >
                  <p
                    className={styles.words}
                    style={
                      {
                        '--widest': Math.max(...aromaOf(terpenes, terpeneId).map((word) => widthOf(`${word},`))),
                      } as CSSProperties
                    }
                  >
                    {aromaOf(terpenes, terpeneId).join(', ')}
                  </p>
                  <h3>
                    {terpene ? (
                      <Link href={`/terpenes/${terpeneId}`}>{terpene.name}</Link>
                    ) : (
                      label(terpeneId)
                    )}
                  </h3>
                  {terpene && terpene.alsoFoundIn.length > 0 && <p>Also in {terpene.alsoFoundIn.join(', ')}.</p>}
                  {!terpene && (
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

      {research.bands.length > 0 && <StrainResearch name={name} bands={research.bands} />}

      <section id="origin" className={styles.history}>
        <h2>Where {name} comes from</h2>
        {node ? (
          <div className={styles.origin}>
            <div className={styles.story}>
              <p>{node.story ?? 'No sourced story yet.'}</p>
              {node.story && <p>{HISTORY_SUPPORT[node.confidence]}</p>}
            </div>
            <Facts
              items={[
                [
                  'Place',
                  node.origin ? [node.origin.place, node.origin.country].filter(Boolean).join(', ') : 'Unknown',
                ],
                ['Era', node.era ?? 'Unknown'],
                ['Breeder', node.breeder ?? (node.kind === 'landrace' ? 'None, a landrace' : 'Unknown')],
              ]}
            />
          </div>
        ) : (
          <p>We have not found a sourced history for {name} yet.</p>
        )}
        {node && hasFamily && (
          <>
            <FamilyTree lineage={lineage} node={node} name={name} leading={leading} />
            <Link className={styles.button} href={`/history/${onMap ? 'map' : 'family'}?strain=${id}`}>
              {onMap ? 'See it on the history map' : 'See it in the whole family tree'}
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
                : shared.length > 0
                  ? 'Share top terpenes with'
                  : 'Compare it with another'}
            </h2>
            <p>
              {similar.length > 0
                ? 'The percentage is how much of the two profiles overlaps, counting only terpenes both labs tested for. Samples vary a lot, so a gap of a few points means little.'
                : `${
                    measured
                      ? 'No other strain here has numbers that can be compared fairly with these. '
                      : 'We know an order, not amounts, so nobody can say how close these really are. '
                  }${shared.length > 0 ? 'They are matched by their top three terpenes, without a score.' : ''}`}
            </p>
            <CompareWith id={id} />
          </header>
          <ul>
            {[
              ...similar.map(({ strain: other, score }) => ({ other, badge: `${percentText(score)} overlap` })),
              ...shared.map(({ strain: other, label: text }) => ({ other, badge: capital(text) })),
            ].map(({ other, badge }) => (
              <li key={other.id}>
                {card(other, badge)}
                <Link href={`/compare?a=${id}&b=${other.id}`} aria-label={`Compare ${name} with ${shortName(other.name)}`}>
                  Compare
                </Link>
              </li>
            ))}
          </ul>
          {mixStrains.some((strain) => strain.id === id) && (
            <Link className={styles.button} href={`/mix?from=${id}`}>
              Open {name} in the bud mixer
            </Link>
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
          <Drawer title="Research on its main terpenes" count={research.papers.length}>
            <ul>
              {research.papers.map((paper) => (
                <li key={paper.id}>
                  <Link href={`/research/${paper.id}`}>{paper.title}</Link> ({VERIFICATION_LABEL[paper.verification]})
                </li>
              ))}
            </ul>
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
