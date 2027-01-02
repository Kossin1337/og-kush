import type { Arrangement } from './TopicCrowd'

/**
 * How each topic page is staged. The picture keeps its own column all the way down, so no seed ever lies on a word. Its colours stand next to the page, in page.module.scss under `data-topic`.
 * `own`: no crowd. The topic has a drawing of its own, in exhibits/.
 * `night`: the page opens in the dark, so the menu turns light.
 */
export const LOOK: Record<string, { arrangement: Arrangement | 'own'; night?: boolean }> = {
  sleep: { arrangement: 'own', night: true },
  pain: { arrangement: 'right', night: true },
  anxiety: { arrangement: 'right' },
  depression: { arrangement: 'own', night: true },
  headache: { arrangement: 'own', night: true },
  'muscle-spasms': { arrangement: 'own' },
  ptsd: { arrangement: 'right', night: true },
  autism: { arrangement: 'left' },
  gut: { arrangement: 'own' },
  appetite: { arrangement: 'right' },
  lungs: { arrangement: 'own' },
  'children-at-home': { arrangement: 'own' },
  nausea: { arrangement: 'own' },
  epilepsy: { arrangement: 'own' },
  memory: { arrangement: 'right' },
  driving: { arrangement: 'own', night: true },
  heart: { arrangement: 'own', night: true },
  pregnancy: { arrangement: 'own' },
  psychosis: { arrangement: 'own', night: true },
  dependence: { arrangement: 'own' },
  teenagers: { arrangement: 'left' },
  inflammation: { arrangement: 'left' },
  cancer: { arrangement: 'quiet' },
  'other-medicines': { arrangement: 'own' },
}
