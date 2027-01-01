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

/** A verdict, and which outcome it is about when that is not the whole paper. */
export interface Verdict {
  result: PaperResult
  about?: string
}

/**
 * A paper has one verdict, and every page shows that one. Here are the only exceptions: big papers that answer several
 * questions, by topic page. Each names the outcome, and the page then shows the verdict on the whole paper as well.
 */
const ON_TOPIC: Record<string, Record<string, Verdict>> = {
  'wilson-2026-mental-health': {
    sleep: { result: 'effect', about: 'insomnia, with low certainty' },
    dependence: { result: 'mixed', about: 'addictions' },
  },
  'gilman-2022-card-trial': {
    sleep: { result: 'effect', about: 'insomnia' },
    pain: { result: 'null', about: 'pain' },
    anxiety: { result: 'null', about: 'anxiety' },
    depression: { result: 'null', about: 'depression' },
  },
  'petrilli-2022-potency': {
    anxiety: { result: 'mixed', about: 'anxiety' },
    depression: { result: 'mixed', about: 'depression' },
  },
  'gobbi-2019-adolescent': { anxiety: { result: 'null', about: 'a link with anxiety' } },
  'solmi-2023-umbrella': {
    epilepsy: { result: 'effect', about: 'certain epilepsies' },
    driving: { result: 'safety', about: 'driving' },
    pregnancy: { result: 'safety', about: 'pregnancy' },
    psychosis: { result: 'safety', about: 'people prone to mental illness' },
    teenagers: { result: 'safety', about: 'adolescence' },
  },
  'suraev-2026-thc-cbd-sleep': {
    driving: { result: 'null', about: 'simulated driving the next day' },
    memory: { result: 'null', about: 'thinking the next day' },
  },
  'wang-2021-chronic-pain': {
    memory: { result: 'safety', about: 'thinking' },
    nausea: { result: 'safety', about: 'vomiting' },
  },
  'shim-2019-bcp-hpylori': {
    nausea: { result: 'mixed', about: 'nausea' },
    pain: { result: 'mixed', about: 'stomach pain' },
    inflammation: { result: 'mixed', about: 'one marker in the blood' },
  },
  'ricci-2022-geraniol-ibs': { inflammation: { result: 'null', about: 'markers in the blood' } },
  'devinsky-2017-dravet': { 'other-medicines': { result: 'safety', about: 'side effects' } },
  'cogan-2026-entourage-clinical': { 'other-medicines': { result: 'safety', about: 'CBD with THC' } },
  'do-vale-2002-myrcene': {
    sleep: { result: 'effect', about: 'sleep under a barbiturate' },
    anxiety: { result: 'null', about: 'anxiety' },
  },
}

/** The verdict of a paper on a topic page: its own, unless it is listed above with the outcome it is about. */
export const verdictOn = ({ id, result }: { id: string; result: PaperResult }, topic: string): Verdict =>
  ON_TOPIC[id]?.[topic] ?? { result }

export const TOPIC_VERDICTS = Object.entries(ON_TOPIC).flatMap(([id, topics]) =>
  Object.entries(topics).map(([topic, verdict]) => ({ id, topic, ...verdict })),
)

/** "Found an effect", or "Found an effect: insomnia" when the verdict is about one outcome. */
export const verdictLabel = ({ result, about }: Verdict): string => (about ? `${RESULT_LABEL[result]}: ${about}` : RESULT_LABEL[result])
