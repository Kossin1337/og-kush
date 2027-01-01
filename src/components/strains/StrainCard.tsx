import Link from 'next/link'
import type { CSSProperties, ReactNode } from 'react'
import type { StrainCardData } from '@/lib/strainCards'
import { matchesTerpene } from '@/lib/strainFilters'
import type { Potency } from '@/lib/potency'
import type { Evidence } from '@/lib/strainEvidence'
import { terpeneColor } from '@/lib/terpeneColors'
import EvidenceChips from './EvidenceChips'
import styles from './StrainCard.module.scss'

interface Props {
  strain: StrainCardData
  lazy?: boolean
  /** Takes the place of the shop label in the corner of the picture. */
  badge?: ReactNode
  /** The terpene the visitor asked for, set in bold. */
  mark?: string
  /** The nickname that made a search find this strain. */
  nickname?: string | null
  potency?: Potency[]
  /** How much testing the THC and CBD figures rest on. Always shown with them. */
  tested?: string
  /** Sample count and status of the terpene numbers. */
  evidence?: Evidence[]
}

/** The one fact about a strain that a bloom of rings cannot show. Only where a source says it. */
export const MORE_CBD = 'More CBD than THC'

/** A strain as its terpene bloom, on the colour of the terpene that leads. Works in server and client components. */
export default function StrainCard({ strain, lazy = true, badge, mark, nickname, potency = [], tested, evidence = [] }: Props) {
  const { id, name, type, aromas, top } = strain
  const corner = badge ?? type
  return (
    <article className={styles.card} style={{ '--lead': terpeneColor(top[0]?.id ?? '') } as CSSProperties}>
      <span className={styles.art}>
        {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
        <img data-morph="bloom" src={`/blooms/${id}.webp`} alt="" width={440} height={440} loading={lazy ? 'lazy' : 'eager'} />
        {corner && <span className={badge ? styles.badge : styles.type}>{corner}</span>}
        {strain.cbd && !badge && <span className={styles.cbd}>{MORE_CBD}</span>}
      </span>
      <div className={styles.title}>
        <Link href={`/strains/${id}`} className={styles.name}>
          {name}
        </Link>
        {nickname && <span>Also called {nickname}</span>}
      </div>
      <span className={styles.smell}>{aromas.length > 0 ? `Smells ${aromas.join(', ')}` : 'No smell on record'}</span>
      <span className={styles.terpenes}>
        {top.map((terpene) => (
          <span key={terpene.id} data-marked={mark && matchesTerpene(terpene.id, mark) ? '' : undefined}>
            {/* An open ring, like the ones in the bloom, means that only the order is known. */}
            <i style={{ color: terpeneColor(terpene.id) }} data-ring={terpene.share === null ? '' : undefined} />
            {terpene.name}
            {terpene.share !== null && <b>{terpene.share}%</b>}
          </span>
        ))}
        <EvidenceChips evidence={evidence} />
      </span>
      {potency.length > 0 && (
        <span className={styles.potency}>
          {potency.map(({ key, name: label, amount }) => (
            <b key={key}>
              {label} {amount}
            </b>
          ))}{' '}
          <span>
            {potency[0]!.unit}, {tested}
          </span>
        </span>
      )}
    </article>
  )
}
