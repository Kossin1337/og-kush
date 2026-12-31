import type { Confidence } from '@/lib/types'

export const CONFIDENCE_LABEL: Record<Confidence, string> = {
  documented: 'Documented',
  'widely-reported': 'Widely reported',
  disputed: 'Disputed',
}

/** What the labels mean on a link between parent and offspring. Shown wherever links are. */
export const LINK_MEANING =
  'Documented means the breeder lists the cross or described it in an interview; that is their own account, not a genetic test. Widely reported means the most common account. Disputed means a competing or unproven one.'
