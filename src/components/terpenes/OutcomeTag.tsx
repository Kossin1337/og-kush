import ResultMark from '@/components/research/ResultMark'
import { type Outcome, OUTCOME_LABEL } from './findings'
import styles from './OutcomeTag.module.scss'

/** Half-filled disc: some results went one way, some the other. */
export const MixedMark = ({ size = 13 }: { size?: number }) => <ResultMark result="mixed" size={size} />

/** The verdict on a finding, good or bad. `about` names the outcome when the paper as a whole got another verdict. */
export default function OutcomeTag({ outcome, about }: { outcome: Outcome; about?: string }) {
  if (outcome === 'untested') return null
  return (
    <span className={`${styles.tag} ${styles[outcome]}`}>
      <ResultMark result={outcome} size={13} />
      {OUTCOME_LABEL[outcome]}
      {about && `: ${about}`}
    </span>
  )
}
