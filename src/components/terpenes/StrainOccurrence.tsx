import Link from 'next/link'
import type { MeasuredIn, Occurrence, RankedIn } from './occurrence'
import styles from './StrainOccurrence.module.scss'

const PLACE = ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth']

/** Rows shown before the rest folds away. */
const OPEN = 12

/** At most three digits. The strain page shows the value as published. */
const amount = (value: number) => Number(value.toPrecision(3)).toLocaleString('en')

function MeasuredList({ items, color, largest, start = 1 }: { items: MeasuredIn[]; color: string; largest: number; start?: number }) {
  return (
    <ol className={styles.measured} start={start}>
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

export default function StrainOccurrence({ name, color, data }: { name: string; color: string; data: Occurrence }) {
  const { measured, ranked, unnamed, trace, absent } = data
  const largest = Math.max(...measured.map(({ share }) => share))
  const folds = measured.length > OPEN + 3
  if (measured.length + ranked.length + unnamed.length + trace.length + absent.length === 0) {
    return (
      <p>
        None of our strain sources report {name}. They may not have tested for it, so this does not mean it is absent.
      </p>
    )
  }
  return (
    <div className={styles.columns}>
      {measured.length + trace.length + absent.length > 0 && (
        <section>
          <h3>Measured</h3>
          {measured.length > 0 && (
            <>
              <p>
                Share of all terpenes the lab reported. Compare shares, not amounts, because labs differ in method and
                unit. Where no sample count is shown, we have none.
              </p>
              <MeasuredList items={folds ? measured.slice(0, OPEN) : measured} color={color} largest={largest} />
              {folds && (
                <details className={styles.more}>
                  <summary>Show {measured.length - OPEN} more strains with a smaller share</summary>
                  <MeasuredList items={measured.slice(OPEN)} color={color} largest={largest} start={OPEN + 1} />
                </details>
              )}
            </>
          )}
          {trace.length > 0 && <p className={styles.small}>Present, but too little to count: {names(trace)}.</p>}
          {absent.length > 0 && <p className={styles.small}>Tested for and not found: {names(absent)}.</p>}
        </section>
      )}
      {ranked.length > 0 && (
        <section>
          <h3>Ranked, no amounts</h3>
          <p>These sources list terpenes from most to least and give no numbers.</p>
          <RankedList items={ranked} />
        </section>
      )}
      {unnamed.length > 0 && (
        <section>
          <h3>Pinene, form not stated</h3>
          <p>These sources rank “pinene” without saying whether they mean alpha or beta. It could be either.</p>
          <RankedList items={unnamed} />
        </section>
      )}
    </div>
  )
}
