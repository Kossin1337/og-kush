import { parseFinding, subjectOf } from '@/lib/paperFilters'
import { type PaperResult, resultOf } from '@/lib/paperResult'
import { type Substance, SUBSTANCES, substanceOf } from '@/lib/paperSubstance'
import type { EffectSize, Paper } from '@/lib/types'

export interface Trial {
  id: string
  /** What was tested, for whom. */
  topic: string
  people: number
  /** One number per group the source counts apart, otherwise the whole trial. */
  groups: number[]
  /** What people took, as far as the entry says: one line under each group, or one under the whole trial. */
  took: string[]
  /** The last group took placebo. Its people are drawn as thin outlines, so nobody counts them as treated. */
  placebo: boolean
  /** People who are marked on their own, because the source counts them. */
  marked: number
  result: PaperResult
  /** Set when the authors or the numbers call the effect small. */
  effectSize?: EffectSize
  substance: Substance
  finding: string
  /** The weightiest limitation in plain words, or else the first. The study's own page has them all. */
  limit: string
  /** Someone behind it stood to gain. The study's own page says who. */
  ties: boolean
}

const firstSentence = (text: string) => text.split(/(?<=\.)\s+(?=[A-Z])/)[0]!

/**
 * How many people each human trial reports. Every number here stands in that paper's `finding` or `limitations` in
 * data/papers.json, which tests/home.test.ts checks. Two numbers are two groups, and are only split where the entry
 * gives their sizes. Where some people left before the count, the groups do not add up, so the trial stays whole.
 */
export const PEOPLE: Record<
  string,
  { topic: string; people: number[]; took?: string[]; placebo?: true; marked?: number; limit?: string; upTo?: string }
> = {
  'worth-2009-cineole-copd': { topic: 'Eucalyptol in lung disease', people: [242] },
  'florian-2025-cbd-liver': { topic: 'CBD and the liver', people: [151, 50], took: ['151 took CBD', '50 took placebo, drawn as outlines'], placebo: true, marked: 8 },
  'marcotte-2022-driving': { topic: 'Smoking and driving', people: [191] },
  'gilman-2022-card-trial': { topic: 'Getting a medical card', people: [186] },
  'grimison-2024-cinv': { topic: 'THC and CBD for nausea', people: [147] },
  'wang-2025-cbd-terpenes-sleep': { topic: 'CBD with terpenes for sleep', people: [125] },
  'wang-2017-borneol-analgesia': { topic: 'Borneol after surgery', people: [122] },
  'devinsky-2017-dravet': { topic: 'CBD in Dravet syndrome', people: [120] },
  'devinsky-2018-lennox-gastaut': { topic: 'CBD in Lennox-Gastaut, two doses', people: [225] },
  'thiele-2021-tuberous-sclerosis': { topic: 'CBD in tuberous sclerosis', people: [224] },
  'miller-2020-dravet': { topic: 'CBD in Dravet syndrome, two doses', people: [198] },
  'thiele-2018-lennox-gastaut': {
    topic: 'CBD in Lennox-Gastaut syndrome',
    people: [86, 85],
    took: ['86 took CBD', '85 took placebo, drawn as outlines'],
    placebo: true,
    limit: 'One rare epilepsy and a high dose. Side effects came up in 86% with CBD and 69% with placebo.',
    // The rest gives the same difference once more, with its range.
    upTo: 'with placebo.',
  },
  'bonn-miller-2021-ptsd': { topic: 'Cannabis and PTSD', people: [80], took: ['Four groups of about 20 people'] },
  'shim-2019-bcp-hpylori': { topic: 'Caryophyllene and stomach bacteria', people: [66] },
  'ricci-2022-geraniol-ibs': { topic: 'Ginger capsules in irritable bowel', people: [56] },
  'alizadeh-2022-bcp-food-addiction': { topic: 'Caryophyllene and food addiction', people: [52] },
  'dujic-2024-cbd-blood-pressure': { topic: 'CBD and high blood pressure', people: [70] },
  'jadoon-2017-cbd-blood-pressure': { topic: 'CBD in healthy men', people: [9] },
  'juergens-2003-cineole-asthma': { topic: 'Eucalyptol in asthma', people: [32] },
  'narayan-2024-cbd-insomnia': { topic: 'CBD for insomnia', people: [15, 15], placebo: true },
  'arkell-2020-driving': { topic: 'THC and a real car', people: [26] },
  'spindle-2024-limonene-thc': { topic: 'Limonene and THC anxiety', people: [20], took: ['12 of them got the 15 mg dose, 8 did not'] },
  'twelves-2021-nabiximols-glioblastoma': { topic: 'THC and CBD in brain cancer', people: [21] },
  'suraev-2026-thc-cbd-sleep': { topic: 'THC and CBD for insomnia', people: [20] },
  'ben-menachem-2020-stiripentol-valproate': { topic: 'CBD with two epilepsy medicines', people: [34] },
  'vanlandingham-2020-cbd-clobazam': { topic: 'CBD with the medicine clobazam', people: [20] },
  'pinene-thc-2025-memory': { topic: 'Pinene and memory', people: [19] },
  'johnson-2023-myrcene-driving': { topic: 'Myrcene and driving', people: [10], took: ['All 10 took myrcene'], limit: 'Only 10 men, too few to be sure.' },
}

/** The order of the overview: what a reader could miss comes before what worked. */
export const GROUPS = ['null', 'mixed', 'safety', 'effect'] as const satisfies PaperResult[]
const groupOf = ({ result }: { result: PaperResult }) => GROUPS.findIndex((group) => group === result)

/** Every human trial in the library, grouped by result, then by what was tested, the largest first. */
export const humanTrials = (papers: Paper[]): Trial[] =>
  papers
    .filter(({ id, evidenceLevel }) => evidenceLevel === 'rct' && PEOPLE[id])
    .map((paper) => {
      const { topic, people, took, placebo, marked, limit, upTo } = PEOPLE[paper.id]!
      const { text, tags } = parseFinding(paper.finding)
      return {
        id: paper.id,
        topic,
        groups: people,
        people: people.reduce((sum, group) => sum + group, 0),
        took: took ?? [],
        placebo: placebo ?? false,
        marked: marked ?? 0,
        result: resultOf(paper, tags, subjectOf(paper)),
        effectSize: paper.effectSize,
        finding: upTo ? text.slice(0, text.indexOf(upTo) + upTo.length) : text,
        substance: substanceOf(paper),
        ties: Boolean(paper.interests),
        limit: limit ?? firstSentence(paper.limitations ?? ''),
      }
    })
    .sort((a, b) => groupOf(a) - groupOf(b) || SUBSTANCES.indexOf(a.substance) - SUBSTANCES.indexOf(b.substance) || b.people - a.people)

/** An effect so small that its people are drawn small as well. */
export const isTiny = ({ result, effectSize }: Trial): boolean => result === 'effect' && effectSize === 'very-small'

/** Index of the first person on placebo. Nobody has it when the source does not count the groups apart. */
export const placeboFrom = ({ placebo, people, groups }: Trial): number => (placebo ? people - groups.at(-1)! : people)
