import Link from 'next/link'
import styles from './GalaxyTeaser.module.scss'

/**
 * A full-width invitation to the galaxy for other pages. Needs no script and no data.
 * The pictures are made by scripts/blooms/galaxy-still.mjs.
 */
export default function GalaxyTeaser({ strains = 112 }: { strains?: number }) {
  return (
    <section className={styles.teaser} aria-labelledby="galaxy-teaser">
      <picture className={styles.picture}>
        <source media="(max-width: 67.99rem)" srcSet="/galaxy/night-tall-1040.webp" width={520} height={700} />
        <img
          src="/galaxy/night-900.webp"
          srcSet="/galaxy/night-900.webp 900w, /galaxy/night-1800.webp 1800w"
          sizes="76vw"
          width={1560}
          height={1090}
          loading="lazy"
          alt=""
        />
      </picture>
      <div className={styles.words}>
        <h2 id="galaxy-teaser">Fly through all {strains} terpene profiles</h2>
        <p>The closer two blooms stand, the more alike their terpenes are.</p>
        <Link href="/strains/galaxy">Open the galaxy</Link>
      </div>
    </section>
  )
}
