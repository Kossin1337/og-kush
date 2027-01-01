import ResultMark from '@/components/research/ResultMark'
import type { Outcome } from './findings'
import styles from './OutcomeTag.module.scss'

const LABEL: Record<Exclude<Outcome, 'effect' | 'measured' | 'untested'>, string> = {
  safety: 'Safety finding',
  null: 'No effect found',
  mixed: 'Mixed result',
}

/** Half-filled disc: some results went one way, some the other. */
export const MixedMark = ({ size = 13 }: { size?: number }) => <ResultMark result="mixed" size={size} />

/** Marks findings that a reader could miss: harm, no effect, or disagreement. Ordinary effects get no label. */
export default function OutcomeTag({ outcome }: { outcome: Outcome }) {
  if (outcome === 'effect' || outcome === 'measured' || outcome === 'untested') return null
  return (
    <span className={`${styles.tag} ${styles[outcome]}`}>
      <ResultMark result={outcome} size={13} />
      {LABEL[outcome]}
    </span>
  )
}
