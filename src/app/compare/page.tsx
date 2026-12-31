import type { Metadata } from 'next'
import Link from 'next/link'
import CompareView from '@/components/strains/CompareView'
import { strains } from '@/lib/data'
import { extremePairs, mostSimilar, sameOrder } from '@/lib/similarity'
import type { Strain } from '@/lib/types'
import { buildComparison, FACT_ROWS } from './model'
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

function suggestions(first: Strain | undefined): { text: string; pair: [Strain, Strain] }[] {
  if (first) {
    const near = mostSimilar(first, strains, 3).map(({ strain }) => strain)
    return (near.length > 0 ? near : sameOrder(first, strains).slice(0, 3)).map((other) => ({
      text: near.length > 0 ? 'Similar measured profile' : 'Same published order',
      pair: [first, other],
    }))
  }
  const extremes = extremePairs(strains)
  const known = KNOWN.map((ids) => ids.flatMap((id) => strains.find((strain) => strain.id === id) ?? []))
  return [
    ...known.flatMap(([a, b]) => (a && b ? [{ text: 'Two names you know', pair: [a, b] as [Strain, Strain] }] : [])),
    ...(extremes
      ? [
          { text: 'The closest measured pair', pair: extremes.closest },
          { text: 'The furthest apart', pair: extremes.furthest },
        ]
      : []),
  ]
}

export default async function ComparePage({ searchParams }: Props) {
  const ids = requested(await searchParams)
  const model = buildComparison(ids)
  const unknown = ids.filter((id) => !strains.some((strain) => strain.id === id))
  const options = strains.map(({ id, name }) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name, 'en'))
  const ideas = model.columns.length < 2 ? suggestions(strains.find(({ id }) => id === model.columns[0]?.id)) : []

  return (
    <CompareView model={model} options={options} factRows={[...FACT_ROWS]}>
      {unknown.length + ideas.length > 0 ? (
        <>
          {unknown.length > 0 && <p>We have no strain called {listed.format(unknown.map((id) => `“${id}”`))}.</p>}
          {ideas.length > 0 && (
            <div className={styles.ideas}>
              <h2>{model.columns.length === 1 ? 'Pick a second one, or try these' : 'Or start with a pair'}</h2>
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
                        {a.name} and {b.name}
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
