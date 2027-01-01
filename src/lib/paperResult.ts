import type { FindingTag, Subject } from './paperFilters'
import type { Certainty, EffectSize, PaperOutcome } from './types'

/**
 * What a paper reports, in one word. `effect` says only that something changed, which is not the same as a benefit:
 * cells that die in a dish count too. `measured` papers describe or count something and test no effect.
 */
export type PaperResult = 'safety' | 'null' | 'mixed' | 'effect' | 'measured'

/** The order of every key and chart: what a reader could miss comes first. */
export const RESULTS: PaperResult[] = ['safety', 'null', 'mixed', 'effect', 'measured']

export const RESULT_LABEL: Record<PaperResult, string> = {
  safety: 'Safety finding',
  null: 'No clear effect',
  mixed: 'Mixed result',
  effect: 'Found an effect',
  measured: 'Measured or described',
}

const SMALL: Record<EffectSize, string> = { small: 'Found a small effect', 'very-small': 'Found a very small effect' }

/** The verdict in words. An effect that its authors call small is called small wherever it is named. */
export const resultLabel = ({ result, effectSize, linkOnly }: { result: PaperResult; effectSize?: EffectSize; linkOnly?: boolean }): string =>
  linkOnly ? 'Seen together only' : result === 'effect' && effectSize ? SMALL[effectSize] : RESULT_LABEL[result]

/** For sentences: "3 papers on sleep found no clear effect". */
export const RESULT_VERB: Record<PaperResult, [one: string, many: string]> = {
  safety: ['is about safety', 'are about safety'],
  null: ['found no clear effect', 'found no clear effect'],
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
  // Survival differed, tumour growth did not, and the trial was built to test safety.
  'twelves-2021-nabiximols-glioblastoma': 'mixed',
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
  // Against it as a treatment for cancer, possibly useful for nausea.
  'braun-2024-asco-guideline': 'mixed',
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
  certainty?: Certainty
  effectSize?: EffectSize
  /** The study saw two things go together and could not show more. */
  linkOnly?: boolean
  /** For one outcome: how many people it is about, null when unknown. */
  participants?: number | null
  /** For one outcome of a review: how many studies were pooled for it. */
  studies?: number
}

/**
 * A paper has one verdict, and every page shows that one. The only exceptions are big papers that answer several
 * questions. Their `outcomes` in the data name the topic page, the outcome, and how many people it is about.
 */
export function verdictOn(
  { result, certainty, effectSize, linkOnly, outcomes }: Pick<Verdict, 'result' | 'certainty' | 'effectSize' | 'linkOnly'> & { outcomes?: PaperOutcome[] },
  topic: string,
): Verdict {
  const own = outcomes?.find((outcome) => outcome.topic === topic)
  return own
    ? {
        result: own.result,
        about: own.about,
        certainty: own.certainty,
        effectSize: own.effectSize,
        participants: own.participants,
        studies: own.studies,
      }
    : { result, certainty, effectSize, linkOnly }
}

/** Low certainty must look faint wherever a result is drawn. */
export const isFaint = ({ certainty }: { certainty?: Certainty }): boolean => certainty === 'low' || certainty === 'very-low'

/** A survey is no trial without a control group, but nobody was compared in this one either. */
const SURVEYS = ['baron-2018-headache-strains']
/** However many took part: without anybody to compare them with, it must not look solid. */
export const nobodyCompared = ({ id, evidenceLevel }: { id: string; evidenceLevel: string }): boolean =>
  evidenceLevel === 'uncontrolled' || evidenceLevel === 'case-report' || SURVEYS.includes(id)

export const CERTAINTY_LABEL: Record<Certainty, string> = {
  high: 'high certainty',
  moderate: 'moderate certainty',
  low: 'low certainty',
  'very-low': 'very low certainty',
}

/** "Found an effect", or "Found an effect: insomnia, low certainty" when it is about one outcome and hardly sure. */
export const verdictLabel = (verdict: Verdict): string => {
  const label = verdict.about ? `${resultLabel(verdict)}: ${verdict.about}` : resultLabel(verdict)
  return verdict.certainty && isFaint(verdict) ? `${label}, ${CERTAINTY_LABEL[verdict.certainty]}` : label
}
