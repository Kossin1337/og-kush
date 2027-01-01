import Link from 'next/link'
import { UNKNOWN_PINENE } from '@/lib/strainTerpenes'
import type { MeasuredIn, Occurrence, RankedIn } from './occurrence'
import styles from './StrainOccurrence.module.scss'

const PLACE = ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth']

/** At most three digits. The strain page shows the value as published. */
const amount = (value: number) => Number(value.toPrecision(3)).toLocaleString('en')

function MeasuredList({ items, color, largest }: { items: MeasuredIn[]; color: string; largest: number }) {
  return (
    <ol className={styles.measured}>
      {items.map(({ strain, share, value, unit, samples, leads }) => (
        <li key={strain.id}>
          <Link href={`/strains/${strain.id}`}>{strain.name}</Link>
          <span className={styles.track} aria-hidden>
            <span style={{ width: `${(share / largest) * 100}%`, background: color }} />
          </span>
          <span className={styles.share}>
            {share < 0.01 ? 'under 1' : Math.round(share * 100)}%{leads && <strong> largest</strong>}
          </span>
          <span className={styles.amount}>
            {amount(value)} {unit}
            {samples ? `, ${samples} ${samples === 1 ? 'sample' : 'samples'}` : ''}
          </span>
        </li>
      ))}
    </ol>
  )
}

function RankedList({ items }: { items: RankedIn[] }) {
  const places = [...new Set(items.map(({ place }) => place))]
  return (
    <dl className={styles.ranked}>
      {places.map((place) => (
        <div key={place}>
          <dt>{PLACE[place] ?? `Place ${place}`}</dt>
          <dd>
            <ul>
              {items
                .filter((item) => item.place === place)
                .map(({ strain }) => (
                  <li key={strain.id}>
                    <Link href={`/strains/${strain.id}`}>{strain.name}</Link>
                  </li>
                ))}
            </ul>
          </dd>
        </div>
      ))}
    </dl>
  )
}

const names = (strains: Occurrence['trace']) => strains.map(({ name }) => name).join(', ')

const count = (items: unknown[]) => `${items.length} ${items.length === 1 ? 'strain' : 'strains'}`

/** The complete lists behind the pictures. Folded, because the page has already shown the largest shares. */
export default function StrainOccurrence({ name, color, data }: { name: string; color: string; data: Occurrence }) {
  const { measured, ranked, unnamed, trace, absent } = data
  const largest = Math.max(...measured.map(({ share }) => share))
  if (measured.length + ranked.length + unnamed.length + trace.length + absent.length === 0) {
    return (
      <p className={styles.nothing}>
        None of our strain sources report {name}. They may not have tested for it, so this does not mean it is absent.
      </p>
    )
  }
  return (
    <div className={styles.lists}>
      {measured.length > 0 && (
        <details>
          <summary>Every measured share: {count(measured)}</summary>
          <p>
            Share of all terpenes the lab reported. Compare shares, not amounts, because labs differ in method and unit.
            Where no sample count is shown, we have none.
          </p>
          <MeasuredList items={measured} color={color} largest={largest} />
        </details>
      )}
      {ranked.length > 0 && (
        <details>
          <summary>Ranked without amounts: {count(ranked)}</summary>
          <p>These sources list terpenes from most to least and give no numbers.</p>
          <RankedList items={ranked} />
        </details>
      )}
      {unnamed.length > 0 && (
        <details>
          <summary>{UNKNOWN_PINENE}: {count(unnamed)}</summary>
          <p>These sources rank “pinene” without saying whether they mean alpha or beta. It could be either.</p>
          <RankedList items={unnamed} />
        </details>
      )}
      {trace.length + absent.length > 0 && (
        <details>
          <summary>Tested, but not found or too little to count: {count([...trace, ...absent])}</summary>
          {trace.length > 0 && <p>Present, but too little to count: {names(trace)}.</p>}
          {absent.length > 0 && <p>Tested for and not found: {names(absent)}.</p>}
        </details>
      )}
    </div>
  )
}
