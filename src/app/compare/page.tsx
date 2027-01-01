import type { Metadata } from 'next'
import Link from 'next/link'
import CompareView, { type PartnerScores } from '@/components/strains/CompareView'
import { strains } from '@/lib/data'
import { shortName } from '@/components/strains/facts'
import { sharedTop } from '@/components/strains/shared'
import { extremePairs, mostSimilar, similarity } from '@/lib/similarity'
import { strainChoices } from '@/lib/strainChoices'
import { measurement, percentText } from '@/lib/strainTerpenes'
import type { Strain } from '@/lib/types'
import { buildComparison, EXAMPLE, FACT_ROWS, findingFor } from './model'
import styles from './page.module.scss'

type Query = Record<string, string | string[] | undefined>
type Props = { searchParams: Promise<Query> }

const requested = (query: Query): string[] => ['a', 'b', 'c'].flatMap((key) => query[key] || []).flat()

/** Well-known names, picked by hand. Not a ranking. */
const KNOWN = [
  ['og-kush', 'sour-diesel'],
  ['blue-dream', 'jack-herer'],
]

const listed = new Intl.ListFormat('en-GB')

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { columns } = buildComparison(requested(await searchParams))
  const names = listed.format(columns.map(({ name }) => name))
  return {
    title: columns.length > 1 ? `${names} compared` : 'Compare strains',
    description:
      columns.length > 1
        ? `Terpenes, data quality and family background of ${names}, side by side.`
        : 'Put two or three cannabis strains side by side: terpenes, data quality and family background.',
    // Every order of the same strains is one page to a search engine.
    alternates: {
      canonical:
        columns.length > 1
          ? `/compare?${columns
              .map(({ id }) => id)
              .sort()
              .map((id, i) => `${'abc'[i]}=${id}`)
              .join('&')}`
          : '/compare',
    },
  }
}

/** Pairs to start with. Each says what makes it worth a look. */
function suggestions(first: Strain | undefined): { text: string; pair: [Strain, Strain] }[] {
  const overlapOf = ([a, b]: [Strain, Strain]) => {
    const { score } = similarity(a, b)
    return score === null ? '' : percentText(score)
  }
  const found = (pair: [Strain, Strain]) => findingFor(pair)?.headline ?? ''
  if (first) {
    const near = mostSimilar(first, strains, 3).map(({ strain }) => strain)
    const others = near.length > 0 ? near : sharedTop(first, strains, 3).map(({ strain }) => strain)
    return others.map((other) => {
      const pair: [Strain, Strain] = [first, other]
      const overlap = overlapOf(pair)
      return { text: `${overlap && `${overlap} overlap. `}${found(pair)}`, pair }
    })
  }
  const extremes = extremePairs(strains)
  const known = KNOWN.flatMap((ids): [Strain, Strain][] => {
    const [a, b] = ids.flatMap((id) => strains.find((strain) => strain.id === id) ?? [])
    return a && b ? [[a, b]] : []
  })
  return [
    ...known.map((pair) => {
      const detail = findingFor(pair)?.detail.split(/(?<=\.) /).at(-1) ?? ''
      return { text: `${found(pair)} ${detail}`.trim(), pair }
    }),
    ...(extremes
      ? [
          { text: `The closest pair we can score: ${overlapOf(extremes.closest)} overlap.`, pair: extremes.closest },
          { text: `The furthest apart we can score: ${overlapOf(extremes.furthest)} overlap.`, pair: extremes.furthest },
        ]
      : []),
  ]
}

export default async function ComparePage({ searchParams }: Props) {
  const ids = requested(await searchParams)
  const asked = buildComparison(ids)
  const example = asked.columns.length === 0
  const model = example ? buildComparison(EXAMPLE) : asked
  const unknown = ids.filter((id) => !strains.some((strain) => strain.id === id))
  const chosen = model.columns.flatMap(({ id }) => strains.find((strain) => strain.id === id) ?? [])
  const options = strainChoices(strains)
  const scores: PartnerScores = {
    measured: strains.filter((strain) => measurement(strain)).map(({ id }) => id),
    with: Object.fromEntries(chosen.map((a) => [a.id, strains.filter((b) => similarity(a, b).score !== null).map(({ id }) => id)])),
  }
  const ideas = asked.columns.length < 2 ? suggestions(strains.find(({ id }) => id === asked.columns[0]?.id)) : []

  return (
    <CompareView model={model} options={options} scores={scores} factRows={[...FACT_ROWS]} example={example}>
      {unknown.length + ideas.length > 0 ? (
        <>
          {unknown.length > 0 && <p>We have no strain called {listed.format(unknown.map((id) => `“${id}”`))}.</p>}
          {ideas.length > 0 && (
            <div className={styles.ideas}>
              <h2>{example ? 'Or try another pair' : 'Pick a second one, or try these'}</h2>
              <ul>
                {ideas.map(({ text, pair: [a, b] }) => (
                  <li key={`${a.id}-${b.id}`}>
                    <Link href={`/compare?a=${a.id}&b=${b.id}`}>
                      <span className={styles.blooms}>
                        {[a, b].map(({ id }) => (
                          // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
                          <img key={id} src={`/blooms/${id}.webp`} alt="" width={440} height={440} />
                        ))}
                      </span>
                      <strong>
                        {shortName(a.name)} and {shortName(b.name)}
                      </strong>
                      <span>{text}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      ) : null}
    </CompareView>
  )
}
