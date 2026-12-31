import ResultMark from '@/components/research/ResultMark'
import type { Outcome } from './findings'
import styles from './OutcomeTag.module.scss'

const LABEL: Record<Exclude<Outcome, 'effect' | 'untested'>, string> = {
  safety: 'Safety finding',
  null: 'No effect found',
  mixed: 'Mixed result',
}

/** Marks findings that a reader could miss: harm, no effect, or disagreement. Ordinary effects get no label. */
export default function OutcomeTag({ outcome }: { outcome: Outcome }) {
  if (outcome === 'effect' || outcome === 'untested') return null
  return (
    <span className={`${styles.tag} ${styles[outcome]}`}>
      {outcome === 'mixed' ? (
        <svg width={13} height={13} viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="8" r="6.7" fill="none" stroke="currentColor" strokeWidth="2.2" />
          <path d="M8 1.3a6.700 6.700 0 0 1 0 13.400z" fill="currentColor" />
        </svg>
      ) : (
        <ResultMark tags={[outcome]} size={13} />
      )}
      {LABEL[outcome]}
    </span>
  )
}
