import Link from 'next/link'
import type { CSSProperties } from 'react'
import type { StrainCardData } from '@/lib/strainCards'
import { terpeneColor } from '@/lib/terpeneColors'
import styles from './StrainCard.module.scss'

/** A strain as its terpene bloom, on the colour of the terpene that leads. Works in server and client components. */
export default function StrainCard({ strain, lazy = true }: { strain: StrainCardData; lazy?: boolean }) {
  const { id, name, type, aromas, top } = strain
  return (
    <Link href={`/strains/${id}`} className={styles.card} style={{ '--lead': terpeneColor(top[0]?.id ?? '') } as CSSProperties}>
      <span className={styles.art}>
        {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
        <img src={`/blooms/${id}.webp`} alt="" width={440} height={440} loading={lazy ? 'lazy' : 'eager'} />
        {type && <span className={styles.type}>{type}</span>}
      </span>
      <strong className={styles.name}>{name}</strong>
      <span className={styles.smell}>{aromas.length > 0 ? `Smells ${aromas.join(', ')}` : 'Smell not recorded'}</span>
      <span className={styles.terpenes}>
        {top.map((terpene) => (
          <span key={terpene.id}>
            <i style={{ background: terpeneColor(terpene.id) }} />
            {terpene.name}
            {terpene.share !== null && <b>{terpene.share}%</b>}
          </span>
        ))}
      </span>
    </Link>
  )
}
