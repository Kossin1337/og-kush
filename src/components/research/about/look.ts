import type { Arrangement } from './TopicCrowd'

/**
 * How each topic page is staged. The picture keeps its own column all the way down, so no seed ever lies on a word. Its colours stand next to the page, in page.module.scss under `data-topic`.
 * `night`: the page opens in the dark, so the menu turns light.
 */
export const LOOK: Record<string, { arrangement: Arrangement; night?: boolean }> = {
  sleep: { arrangement: 'left', night: true },
  pain: { arrangement: 'right', night: true },
  anxiety: { arrangement: 'right' },
  depression: { arrangement: 'quiet', night: true },
  nausea: { arrangement: 'left' },
  epilepsy: { arrangement: 'right' },
  memory: { arrangement: 'right' },
  driving: { arrangement: 'left', night: true },
  heart: { arrangement: 'left', night: true },
  pregnancy: { arrangement: 'quiet' },
  psychosis: { arrangement: 'right', night: true },
  dependence: { arrangement: 'right' },
  teenagers: { arrangement: 'left' },
  inflammation: { arrangement: 'left' },
  cancer: { arrangement: 'quiet' },
  'other-medicines': { arrangement: 'right' },
}
