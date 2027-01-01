import type { Confidence } from '@/lib/types'
import { CONFIDENCE_LABEL } from './confidence'
import styles from './Meaning.module.scss'

const LINKS: Record<Confidence, string> = {
  documented: 'The breeder lists the cross or described it in an interview. That is their own account, not a genetic test.',
  'widely-reported': 'The most common account.',
  disputed: 'A competing or unproven account.',
}
export const EVENTS: Record<Confidence, string> = {
  documented: 'Written down in a study, an official record or news reporting.',
  'widely-reported': 'The most common account.',
  disputed: 'Sources disagree, or the claim is unproven.',
}

/** What the three labels mean. A page explains them once in full; elsewhere they are folded away. */
export default function Meaning({ of = 'links', open }: { of?: 'links' | 'events'; open?: boolean }) {
  const text = of === 'links' ? LINKS : EVENTS
  return (
    <details className={styles.meaning} open={open}>
      <summary>How sure we are: what the labels mean</summary>
      <dl>
        {(Object.keys(text) as Confidence[]).map((label) => (
          <div key={label}>
            <dt>{CONFIDENCE_LABEL[label]}</dt>
            <dd>{text[label]}</dd>
          </div>
        ))}
      </dl>
    </details>
  )
}
