import type { Arrangement } from './TopicCrowd'

/**
 * How each topic page is staged. Its colours stand next to the page, in page.module.scss under `data-topic`.
 * `night`: the page opens in the dark, so the menu turns light.
 */
export const LOOK: Record<string, { arrangement: Arrangement; night?: boolean }> = {
  sleep: { arrangement: 'swing', night: true },
  pain: { arrangement: 'right', night: true },
  anxiety: { arrangement: 'swing' },
  depression: { arrangement: 'quiet', night: true },
  nausea: { arrangement: 'left' },
  epilepsy: { arrangement: 'right' },
  memory: { arrangement: 'swing' },
  driving: { arrangement: 'left', night: true },
  pregnancy: { arrangement: 'quiet' },
  psychosis: { arrangement: 'right', night: true },
  dependence: { arrangement: 'swing' },
  teenagers: { arrangement: 'left' },
  inflammation: { arrangement: 'left' },
  cancer: { arrangement: 'quiet' },
  'other-medicines': { arrangement: 'right' },
}
