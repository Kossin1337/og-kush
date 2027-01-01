import type { Source } from '@/lib/types'
import styles from './Checked.module.scss'
import { CHECK_LABEL, checkOf, checkText, type Check } from './check'

type Props = ({ sources: Source[]; check?: never } | { check: Check | null; sources?: never }) & {
  /** Says nothing about an opened source. Only where the page tells that unmarked links have one. */
  exceptions?: boolean
  /** In the middle of a sentence. */
  lower?: boolean
}

/** How well we checked a claim: from its sources where they are at hand, or from the short mark sent with a link. */
export default function Checked({ sources, check, exceptions, lower }: Props) {
  const best = sources ? checkOf(sources) : check
  const text = sources ? checkText(sources) : best ? CHECK_LABEL[best] : 'No source'
  if (exceptions && best === 'opened') return null
  return (
    <span className={styles.checked} data-weak={best === 'opened' ? undefined : ''}>
      {lower ? text.toLowerCase() : text}
    </span>
  )
}
