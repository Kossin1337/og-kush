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
  dementia: { arrangement: 'own', night: true },
  memory: { arrangement: 'right' },
  alcohol: { arrangement: 'own', night: true },
  driving: { arrangement: 'own', night: true },
  heart: { arrangement: 'own', night: true },
  fertility: { arrangement: 'own' },
  pregnancy: { arrangement: 'own' },
  psychosis: { arrangement: 'own', night: true },
  dependence: { arrangement: 'own' },
  teenagers: { arrangement: 'left' },
  glaucoma: { arrangement: 'own', night: true },
  inflammation: { arrangement: 'left' },
  cancer: { arrangement: 'quiet' },
  surgery: { arrangement: 'own' },
  movement: { arrangement: 'own' },
  adhd: { arrangement: 'own' },
  opioids: { arrangement: 'own', night: true },
  skin: { arrangement: 'own' },
  vaping: { arrangement: 'own', night: true },
  diabetes: { arrangement: 'own' },
  periods: { arrangement: 'own', night: true },
  'other-medicines': { arrangement: 'own' },
}
