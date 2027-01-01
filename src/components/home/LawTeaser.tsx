import Link from 'next/link'
import type { CSSProperties } from 'react'
import { lawPlaces } from '@/lib/lawData'
import { isState, STATUS, STATUSES } from '@/lib/laws'
import styles from './LawTeaser.module.scss'

const countries = lawPlaces.filter(({ id }) => !isState(id))

/** The law map as a picture that fills with colour while it scrolls in. Leads to the real one. */
export default function LawTeaser() {
  return (
    <section className={styles.laws} aria-labelledby="law-teaser" data-night="">
      <div className={styles.world} aria-hidden="true">
        {/* eslint-disable @next/next/no-img-element -- a drawing that has to stay sharp */}
        <img src="/laws/world.svg" alt="" width={876} height={424} loading="lazy" />
        <img src="/laws/world.svg" alt="" width={876} height={424} loading="lazy" />
        {/* eslint-enable @next/next/no-img-element */}
      </div>
      <div className={styles.words}>
        <h2 id="law-teaser">A shrug here, years in prison there</h2>
        <p>What the law does to an adult with a little cannabis, in {countries.length} countries and territories and every US state.</p>
        <Link href="/laws">Open the law map</Link>
      </div>
      <ul>
        {STATUSES.map((status) => {
          const count = countries.filter((place) => place.status === status).length
          const { label, color, ink } = STATUS[status]
          return (
            <li key={status} style={{ '--share': count, '--color': color, '--ink': ink } as CSSProperties}>
              <strong>{count}</strong> {label}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
