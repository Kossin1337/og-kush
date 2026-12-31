import Link from 'next/link'
import NuggetStage from '@/components/NuggetStage'
import StrainSearch from '@/components/StrainSearch'
import { lineage, papers, strains, terpenes } from '@/lib/data'
import styles from './page.module.scss'

export default function Home() {
  const landraces = lineage.nodes.filter((n) => n.kind === 'landrace').length
  return (
    <>
      <section className={styles.hero}>
        <div className={styles.copy}>
          <h1>Know what is in the bud</h1>
          <p>Terpenes, family trees and the medical studies behind them. Every claim links to its source.</p>
          <StrainSearch strains={strains.map(({ id, name, aliases }) => ({ id, name, aliases }))} />
        </div>
        <NuggetStage className={styles.nugget} />
      </section>
      <section className={styles.paths}>
        <Link href="/terpenes" className={styles.path}>
          <h2>What terpenes do</h2>
          <p>
            {terpenes.length} terpenes and {papers.length} papers, sorted by how strong the evidence is. Human trials
            come before cell studies.
          </p>
        </Link>
        <Link href="/history" className={styles.path}>
          <h2>Where strains come from</h2>
          <p>
            {landraces} landraces on a world map, and the crosses that turned them into today&rsquo;s cultivars. Disputed
            parents are marked.
          </p>
        </Link>
      </section>
    </>
  )
}
