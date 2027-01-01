import Link from 'next/link'
import type { CSSProperties, ReactNode } from 'react'
import type { StrainCardData } from '@/lib/strainCards'
import { matchesTerpene } from '@/lib/strainFilters'
import { terpeneColor } from '@/lib/terpeneColors'
import styles from './StrainCard.module.scss'

interface Props {
  strain: StrainCardData
  lazy?: boolean
  /** Takes the place of the shop label in the corner of the picture. */
  badge?: ReactNode
  /** The terpene the visitor asked for, set in bold. */
  mark?: string
}

/** A strain as its terpene bloom, on the colour of the terpene that leads. Works in server and client components. */
export default function StrainCard({ strain, lazy = true, badge, mark }: Props) {
  const { id, name, type, aromas, top } = strain
  const corner = badge ?? type
  return (
    <article className={styles.card} style={{ '--lead': terpeneColor(top[0]?.id ?? '') } as CSSProperties}>
      <span className={styles.art}>
        {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
        <img data-morph="bloom" src={`/blooms/${id}.webp`} alt="" width={440} height={440} loading={lazy ? 'lazy' : 'eager'} />
        {corner && <span className={badge ? styles.badge : styles.type}>{corner}</span>}
      </span>
      <Link href={`/strains/${id}`} className={styles.name}>
        {name}
      </Link>
      {aromas.length > 0 && <span className={styles.smell}>Smells {aromas.join(', ')}</span>}
      <span className={styles.terpenes}>
        {top.map((terpene) => (
          <span key={terpene.id} data-marked={mark && matchesTerpene(terpene.id, mark) ? '' : undefined}>
            {/* An open ring, like the ones in the bloom, means that only the order is known. */}
            <i style={{ color: terpeneColor(terpene.id) }} data-ring={terpene.share === null ? '' : undefined} />
            {terpene.name}
            {terpene.share !== null && <b>{terpene.share}%</b>}
          </span>
        ))}
      </span>
    </article>
  )
}
