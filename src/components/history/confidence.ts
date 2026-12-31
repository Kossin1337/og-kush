import type { Confidence } from '@/lib/types'

export const CONFIDENCE_LABEL: Record<Confidence, string> = {
  documented: 'Documented',
  'widely-reported': 'Widely reported',
  disputed: 'Disputed',
}
