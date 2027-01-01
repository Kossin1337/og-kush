import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { CSSProperties } from 'react'
import PlaceFacts, { tidy } from '@/components/laws/PlaceFacts'
import StatusBands from '@/components/laws/StatusBands'
import { lawPlace, lawPlaces, lawsChecked } from '@/lib/lawData'
import { isState, lawHref, STATUS } from '@/lib/laws'
import { neighboursOf, placeShape } from '@/lib/lawShapes'
import styles from './page.module.scss'

interface Props {
  params: Promise<{ id: string }>
}

export const dynamicParams = false
export const generateStaticParams = () => lawPlaces.map(({ id }) => ({ id }))

/** Names that need an article in a sentence. */
const THE = new Set(['us', 'gb', 'nl', 'bs', 'gm', 'ph', 'ae', 'do', 'mv', 'sc', 'km', 'sb', 'mh', 'cg', 'cf', 'ky', 'tc', 'vg', 'fo', 'us-dc', 'ck', 'im', 'va'])
const inPlace = (id: string, name: string) => (THE.has(id) ? `the ${name}` : name)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const place = lawPlace((await params).id)
  if (!place) return {}
  return { title: `Is cannabis legal in ${inPlace(place.id, place.name)}?`, description: `${STATUS[place.status].label}. ${place.summary}` }
}

const date = new Date(lawsChecked).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })

export default async function PlacePage({ params }: Props) {
  const { id } = await params
  const place = lawPlace(id)
  if (!place) notFound()
  const { label, color, ink } = STATUS[place.status]
  const shape = placeShape(id)
  const near = neighboursOf(id).flatMap((other) => lawPlace(other) ?? [])
  const states = id === 'us' ? lawPlaces.filter((other) => isState(other.id)) : []
  return (
    <article className={styles.place} style={{ '--color': color, '--ink': ink } as CSSProperties}>
      <header className={styles.top} data-law="" data-shape={shape ? '' : undefined}>
        {!shape && <i className={styles.dot} aria-hidden="true" />}
        {shape && (
          <svg viewBox={shape.viewBox} aria-hidden="true">
            {Array.from({ length: 7 }, (_, i) => (
              <path key={i} d={shape.path} transform={`translate(0 ${(shape.unit * (6 - i) * 0.34).toFixed(1)})`} />
            ))}
          </svg>
        )}
        <div>
          <p className={styles.back}>
            <Link href={`/laws?place=${id}`}>See it on the map</Link>
          </p>
          <h1 data-long={place.name.length > 12 || undefined} data-mid={place.name.length > 7 || undefined}>
            <span>Is cannabis legal in {THE.has(id) && 'the '}</span>
            {place.name}
            <span>?</span>
          </h1>
          <p className={styles.verdict}>{label}</p>
          <p className={styles.summary}>{tidy(place.summary)}</p>
        </div>
      </header>
      <div className={styles.body}>
        <PlaceFacts place={place} checked={date} />
        {isState(id) && (
          <p className={styles.federal}>
            <Link href="/laws/us">Federal law</Link> still bans cannabis in every state, also where the state allows it.
          </p>
        )}
      </div>
      {states.length > 0 && (
        <>
          <h2 className={styles.near}>State by state</h2>
          <StatusBands places={states} small />
        </>
      )}
      {near.length > 0 && (
        <section className={styles.neighbours}>
          <h2>Across the border</h2>
          <ul>
            {near.map((other) => (
              <li key={other.id} style={{ '--color': STATUS[other.status].color, '--ink': STATUS[other.status].ink } as CSSProperties}>
                <Link href={lawHref(other.id)}>
                  <strong>{other.name}</strong> {STATUS[other.status].label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}
