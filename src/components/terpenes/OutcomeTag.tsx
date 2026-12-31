import ResultMark from '@/components/research/ResultMark'
import type { Outcome } from './findings'
import styles from './OutcomeTag.module.scss'

const LABEL: Record<Exclude<Outcome, 'effect' | 'untested'>, string> = {
  safety: 'Safety finding',
  null: 'No effect found',
  mixed: 'Mixed result',
}

/** Half-filled disc: some results went one way, some the other. */
export const MixedMark = ({ size = 13 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
    <circle cx="8" cy="8" r="5.9" fill="none" stroke="currentColor" strokeWidth="2.2" />
    <path d="M8 1a7 7 0 0 1 0 14z" fill="currentColor" />
  </svg>
)

/** Marks findings that a reader could miss: harm, no effect, or disagreement. Ordinary effects get no label. */
export default function OutcomeTag({ outcome }: { outcome: Outcome }) {
  if (outcome === 'effect' || outcome === 'untested') return null
  return (
    <span className={`${styles.tag} ${styles[outcome]}`}>
      {outcome === 'mixed' ? <MixedMark /> : <ResultMark tags={[outcome]} size={13} />}
      {LABEL[outcome]}
    </span>
  )
}
