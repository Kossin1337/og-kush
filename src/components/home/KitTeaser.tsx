import Link from 'next/link'
import styles from './KitTeaser.module.scss'

const MADE = [
  { step: 'myrcene', name: 'Myrcene', how: 'the chain stays open' },
  { step: 'limonene', name: 'Limonene', how: 'it closes to a ring' },
  { step: 'pinene', name: 'Alpha-pinene', how: 'it closes twice' },
]

/** The same ten carbons, three times. Leads to the scene in which they move. Pictures: scripts/molecules/stills.cjs. */
export default function KitTeaser() {
  return (
    <section className={styles.kit} aria-labelledby="kit-teaser">
      <header>
        <h2 id="kit-teaser">Same ten carbons, three smells</h2>
        <p>The plant makes one chain, lets go of its pink handle, and folds what is left.</p>
        <Link href="/chemistry">Build them in 3D</Link>
      </header>
      <ul>
        {MADE.map(({ step, name, how }) => (
          <li key={step}>
            <Link href={`/chemistry#${step}`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
              <img src={`/chemistry/${step}.webp`} alt="" width={1275} height={945} loading="lazy" />
              <strong>{name}</strong>
              <span>{how}</span>
            </Link>
          </li>
        ))}
      </ul>
      {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
      <img className={styles.chain} src="/chemistry/chain.webp" alt="" width={1275} height={945} loading="lazy" />
    </section>
  )
}
