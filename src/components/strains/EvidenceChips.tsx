import type { Evidence } from '@/lib/strainEvidence'
import styles from './EvidenceChips.module.scss'

/** What stands behind the numbers, right next to them. Weak data gets a mark, a plain sample count does not. */
export default function EvidenceChips({ evidence }: { evidence: Evidence[] }) {
  if (evidence.length === 0) return null
  return (
    <span className={styles.chips}>
      {evidence.map(({ text, weak }) => (
        <span key={text} data-weak={weak ? '' : undefined}>
          {text}
        </span>
      ))}
    </span>
  )
}
