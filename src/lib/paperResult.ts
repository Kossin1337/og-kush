import type { FindingTag, Subject } from './paperFilters'

/**
 * What a paper reports, in one word. `effect` says only that something changed, which is not the same as a benefit:
 * cells that die in a dish count too. `measured` papers describe or count something and test no effect.
 */
export type PaperResult = 'safety' | 'null' | 'mixed' | 'effect' | 'measured'

/** The order of every key and chart: what a reader could miss comes first. */
export const RESULTS: PaperResult[] = ['safety', 'null', 'mixed', 'effect', 'measured']

export const RESULT_LABEL: Record<PaperResult, string> = {
  safety: 'Safety finding',
  null: 'No effect found',
  mixed: 'Mixed result',
  effect: 'Found an effect',
  measured: 'Measured or described',
}

/** For sentences: "3 papers on sleep found no effect". */
export const RESULT_VERB: Record<PaperResult, [one: string, many: string]> = {
  safety: ['is about safety', 'are about safety'],
  null: ['found no effect', 'found no effect'],
  mixed: ['had a mixed result', 'had mixed results'],
  effect: ['found an effect', 'found an effect'],
  measured: ['measures or describes', 'measure or describe'],
}

/** Words an `outcome` field on a paper may use. */
const FROM_DATA: Record<string, PaperResult> = {
  safety: 'safety',
  null: 'null',
  mixed: 'mixed',
  effect: 'effect',
  benefit: 'effect',
  measured: 'measured',
  descriptive: 'measured',
}

/**
 * How we read the recorded finding of papers that carry no marker and no `outcome` of their own.
 * Anything not listed found an effect, apart from plant chemistry, which only measures. See tests/paperResult.test.ts.
 */
const READ_AS: Record<string, PaperResult> = {
  // Worse driving after myrcene.
  'johnson-2023-myrcene-driving': 'safety',
  // Borderline, or one measure moved and the main ones did not.
  'alizadeh-2022-bcp-food-addiction': 'mixed',
  'spindle-2024-limonene-thc': 'mixed',
  'miller-2013-limonene-breast': 'mixed',
  'donelli-2019-lavender-meta': 'mixed',
  // Better in one way, worse or unchanged in another.
  'do-vale-2002-myrcene': 'mixed',
  'schwarz-2024-terpenes-pain': 'mixed',
  'schwarz-2025-terpene-blends': 'mixed',
  'moore-2026-pinene-limonene-attention': 'mixed',
  'okey-2023-indica-sativa-effects': 'mixed',
  'hoferl-2006-linalool-stress': 'mixed',
  'chua-2013-terpene-stones': 'mixed',
  'suraev-2026-thc-cbd-sleep': 'mixed',
  'filippini-2022-cochrane-ms': 'mixed',
  'solmi-2023-umbrella': 'mixed',
  'jackson-2016-twins-iq': 'mixed',
  // Reviews whose studies disagree.
  'andre-2024-entourage-review': 'mixed',
  'donzelli-2026-entourage-sr': 'mixed',
  'cogan-2026-entourage-clinical': 'mixed',
  // Overviews, uptake in the body, and smell ratings.
  'russo-2011-taming-thc': 'measured',
  'surendran-2021-myrcene-review': 'measured',
  'dalavaye-2024-humulene-review': 'measured',
  'falk-filipsson-1993-limonene-inhalation': 'measured',
  'falk-1990-pinene-uptake': 'measured',
  'gilbert-2018-aroma-perception': 'measured',
  'plumb-2022-nose-knows': 'measured',
  // A survey of customers without a comparison group.
  'baron-2018-headache-strains': 'measured',
}

/** The marker in front of a finding wins, then the paper's own `outcome`, then our reading above. */
export function resultOf(paper: { id: string }, tags: FindingTag[], subject: Subject): PaperResult {
  if (tags.includes('safety')) return 'safety'
  if (tags.includes('null')) return 'null'
  const given = (paper as { outcome?: unknown }).outcome
  const known = typeof given === 'string' ? FROM_DATA[given] : undefined
  return known ?? READ_AS[paper.id] ?? (subject === 'chemistry' ? 'measured' : 'effect')
}

export const READ_IDS = Object.keys(READ_AS)
