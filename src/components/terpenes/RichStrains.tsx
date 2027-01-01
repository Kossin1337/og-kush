import StrainCard from '@/components/strains/StrainCard'
import { type StrainCardData, toCard } from '@/lib/strainCards'
import { type Evidence, evidenceOf } from '@/lib/strainEvidence'
import type { Terpene } from '@/lib/types'
import type { MeasuredIn } from './occurrence'
import styles from './RichStrains.module.scss'

const MOST = 8
/** Smaller shares are in the list below the cards. */
const LEAST = 0.05

/** The strains with the largest measured share of a terpene. The share stands below the picture; nothing here is an effect. */
export default function RichStrains({ measured, terpene, terpenes }: { measured: MeasuredIn[]; terpene: Terpene; terpenes: Terpene[] }) {
  const cards = measured
    // Detector signal and pressed extracts cannot be ranked next to amounts in flower.
    .filter(({ basis, share }, index) => basis === 'flower' && (share >= LEAST || index === 0))
    .slice(0, MOST)
    .flatMap(({ strain, share }): { card: StrainCardData; share: number; evidence: Evidence[] }[] => {
      const card = toCard(strain, terpenes)
      return card ? [{ card, share, evidence: evidenceOf(strain) }] : []
    })
  if (cards.length === 0) return null
  return (
    <ol className={styles.row}>
      {cards.map(({ card, share, evidence }) => (
        <li key={card.id}>
          <StrainCard strain={card} evidence={evidence} />
          <span className={styles.share}>
            <span className={styles.spoken}>Share of {terpene.name.toLowerCase()}: </span>
            {share < 0.01 ? '<1' : Math.round(share * 100)}%
          </span>
        </li>
      ))}
    </ol>
  )
}
