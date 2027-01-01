/** Data shown inside guide figures. Every row names its paper, and tests check that the ids exist. */

import type { PaperResult } from '@/lib/paperResult'

export type Verdict = 'found' | 'none' | 'open'

export const VERDICT_LABEL: Record<Verdict, string> = {
  found: 'Found an interaction',
  none: 'Found no interaction',
  open: 'Mixed or unclear',
}

/** The paper's own verdict that each of these goes with. Where they differ, the figure gives both. */
export const VERDICT_RESULT: Record<Verdict, PaperResult> = { found: 'effect', none: 'null', open: 'mixed' }

export interface EntourageTest {
  paperId: string
  verdict: Verdict
  /** What was tested and what came out, with the reason to doubt it. */
  text: string
}

/**
 * The verdict here is about one question: did terpenes change what THC or CBD does? It follows the paper's own verdict
 * in lib/paperResult.ts: no effect is "none", a mixed result is "open", and "found" needs an effect on that question.
 */

/** Studies that tested terpenes with cannabinoids, or that are often quoted as if they did. */
export const ENTOURAGE_TESTS: EntourageTest[] = [
  {
    paperId: 'spindle-2024-limonene-thc',
    verdict: 'open',
    text: '15 mg of vaporized limonene lowered “anxious” and “paranoid” ratings after 30 mg of THC. Only 12 people got that dose, always in their last session, and a standard anxiety scale showed no significant change (p = 0.08).',
  },
  {
    paperId: 'pinene-thc-2025-memory',
    verdict: 'none',
    text: 'Alpha-pinene at 0.5, 5 or 15 mg did not reduce the memory impairment caused by 30 mg of THC in 19 healthy adults.',
  },
  {
    paperId: 'wang-2025-cbd-terpenes-sleep',
    verdict: 'open',
    text: '125 people with insomnia took CBD with terpenes, or placebo. The share of deep and dream sleep rose very slightly and people did not sleep longer. Nobody got CBD alone, so the gain cannot be credited to the terpenes.',
  },
  {
    paperId: 'lavigne-2021-cannabimimetic',
    verdict: 'open',
    text: 'In mice, humulene, geraniol, linalool and beta-pinene produced cannabinoid-like behaviour, and their effects added to those of a synthetic cannabinoid. It was not tested with THC, so it cannot say what terpenes do to THC.',
  },
  {
    paperId: 'carey-2024-terpenes-thc-rats',
    verdict: 'none',
    text: 'In rats trained to recognize THC, linalool, limonene and humulene did not make THC more potent. Humulene made it slightly less potent at one dose.',
  },
  {
    paperId: 'mcdougall-2022-myrcene-arthritis',
    verdict: 'none',
    text: 'In rats with an inflamed knee, myrcene plus CBD worked no better than myrcene alone.',
  },
  {
    paperId: 'moore-2026-pinene-limonene-attention',
    verdict: 'open',
    text: 'In rats, a high dose of alpha-pinene made the effect of THC on attention worse, while lower doses eased some of it. Limonene eased it only at the lower THC dose.',
  },
  {
    paperId: 'schwarz-2025-terpene-blends',
    verdict: 'open',
    text: 'In mice with nerve pain, terpene blends extracted from cannabis eased pain, but myrcene alone also did. Blocking an adenosine receptor stopped the effect of the blends.',
  },
  {
    paperId: 'schwarz-2024-terpenes-pain',
    verdict: 'open',
    text: 'In mice with nerve pain, injected terpenes eased pain for a while, but through an adenosine receptor. Blocking CB1, the receptor THC acts on, changed nothing.',
  },
  {
    paperId: 'raz-2023-cb1-synergy',
    verdict: 'found',
    text: 'In frog egg cells, 16 terpenes activated the CB1 receptor, and some mixtures with THC did more than the sum of their parts. Four of the authors work for a medical cannabis company.',
  },
  {
    paperId: 'raz-2026-cb1-cb2-synergy',
    verdict: 'found',
    text: 'The same lab later reported synergy between THC and several terpenes, in the same kind of cells. We found no independent team that has repeated it.',
  },
  {
    paperId: 'santiago-2019-absence-entourage',
    verdict: 'none',
    text: 'Six common cannabis terpenes did not activate the CB1 or CB2 receptor, and did not change how THC acts there.',
  },
  {
    paperId: 'finlay-2020-no-entourage',
    verdict: 'none',
    text: 'A second lab tried five terpenes, alone and mixed. They did not change how THC acts at CB1 or CB2.',
  },
  {
    paperId: 'heblinski-2020-trp',
    verdict: 'none',
    text: 'Seven terpenes did not change how THC acts on two other targets, the TRPA1 and TRPV1 channels.',
  },
  {
    paperId: 'dvorakova-2022-neurons',
    verdict: 'none',
    text: 'In cultured nerve cells, four of five terpenes had no notable effect on CB1 signalling.',
  },
]

export interface Signal {
  title: string
  terpenes: string[]
  who: string
  how: string
  seen: string
  notShown: string
  cites: string[]
}

export const SIGNALS: Signal[] = [
  {
    title: 'Tumours, alpha-pinene',
    terpenes: ['alpha-pinene'],
    who: 'Rats and mice',
    how: 'Breathed for 2 years, up to 200 ppm (rats) or 400 ppm (mice)',
    seen: 'Mammary gland, uterus and bladder tumours in rats. Harderian gland, liver and lung tumours in mice',
    notShown: 'Whether cannabis use carries the same risk',
    cites: ['ntp-2026-alpha-pinene-tr606'],
  },
  {
    title: 'Tumours, myrcene',
    terpenes: ['myrcene'],
    who: 'Rats and mice',
    how: 'Feeding tube for 2 years, 0.25 to 1 g/kg',
    seen: 'Kidney tumours in male rats, liver tumours in male mice',
    notShown: 'Whether cannabis use carries the same risk',
    cites: ['ntp-2010-myrcene-tr557'],
  },
  {
    title: 'Tumours, limonene',
    terpenes: ['limonene'],
    who: 'Rats and mice',
    how: 'By mouth, 75 or 150 mg/kg in male rats',
    seen: 'Kidney tumours in male rats, but not in female rats or in mice',
    notShown: 'A clear risk for people. The tumours are linked to a protein specific to male rats',
    cites: ['ntp-1990-limonene-tr347'],
  },
  {
    title: 'Toxic products from heat',
    terpenes: ['myrcene', 'limonene', 'linalool'],
    who: 'No one: a lab simulation',
    how: 'Heated as in dabbing',
    seen: 'Methacrolein, and benzene from most but not from linalool',
    notShown: 'Any health outcome',
    cites: ['meehan-atrash-2017-dabbing', 'meehan-atrash-2019-aerosol'],
  },
  {
    title: 'Skin allergy',
    terpenes: ['limonene', 'linalool', 'geraniol'],
    who: 'Dermatology patients: 4,731 in the UK, 1,476 in Sweden',
    how: 'Patch test with oxidized terpenes',
    seen: '5.0% reacted to limonene and 5.9% to linalool in the UK. In Sweden, 3% to 8% reacted to geraniol, depending on strength',
    notShown: 'How common this is in the general public, or anything about inhaling',
    cites: ['audrain-2014-oxidized-terpenes-allergy', 'hagvall-2018-oxidized-geraniol'],
  },
  {
    title: 'Attention while driving',
    terpenes: ['myrcene'],
    who: '10 people',
    how: 'One 15 mg capsule, then a driving simulator',
    seen: 'More errors on a divided-attention task. Speed control was worse too, a borderline result',
    notShown: 'Effects of the amounts in cannabis, or on a real road',
    cites: ['johnson-2023-myrcene-driving'],
  },
]

/** All three were measured in the same study, so the comparison is like for like. */
export const QUIZ_STRAINS = ['bubba-kush', 'sour-diesel', 'purple-urkle'] as const
