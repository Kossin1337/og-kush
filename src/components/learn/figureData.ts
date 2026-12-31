/** Data shown inside guide figures. Every row names its paper, and tests check that the ids exist. */

export type Verdict = 'found' | 'none' | 'open'

export const VERDICT_LABEL: Record<Verdict, string> = {
  found: 'Found an interaction',
  none: 'Found none',
  open: 'Mixed, or cannot settle it',
}

export interface EntourageTest {
  paperId: string
  verdict: Verdict
  /** What was tested, in a few words. */
  what: string
}

/** Studies that tested terpenes with cannabinoids, or that are often quoted as if they did. */
export const ENTOURAGE_TESTS: EntourageTest[] = [
  { paperId: 'spindle-2024-limonene-thc', verdict: 'found', what: 'Limonene lowered THC anxiety ratings in 12 people' },
  { paperId: 'pinene-thc-2025-memory', verdict: 'none', what: 'Alpha-pinene did not protect memory in 19 people' },
  { paperId: 'wang-2025-cbd-terpenes-sleep', verdict: 'open', what: 'CBD plus terpenes for sleep, without a CBD-only group' },
  { paperId: 'lavigne-2021-cannabimimetic', verdict: 'found', what: 'Four terpenes added to a synthetic cannabinoid in mice' },
  { paperId: 'carey-2024-terpenes-thc-rats', verdict: 'none', what: 'Terpenes did not make THC more potent in rats' },
  { paperId: 'mcdougall-2022-myrcene-arthritis', verdict: 'none', what: 'Myrcene plus CBD worked no better than myrcene in rats' },
  { paperId: 'moore-2026-pinene-limonene-attention', verdict: 'open', what: 'Worse or better attention in rats, depending on the dose' },
  { paperId: 'schwarz-2025-terpene-blends', verdict: 'open', what: 'Terpene blends eased pain in mice, but myrcene alone did too' },
  { paperId: 'schwarz-2024-terpenes-pain', verdict: 'open', what: 'Terpenes eased pain in mice, but not through a cannabinoid receptor' },
  { paperId: 'raz-2023-cb1-synergy', verdict: 'found', what: 'Some mixtures activated CB1 more than expected' },
  { paperId: 'raz-2026-cb1-cb2-synergy', verdict: 'found', what: 'Several terpenes acted in synergy with THC, in the same lab' },
  { paperId: 'santiago-2019-absence-entourage', verdict: 'none', what: 'Six terpenes did not change THC at CB1 or CB2' },
  { paperId: 'finlay-2020-no-entourage', verdict: 'none', what: 'Five terpenes did not change THC at CB1 or CB2' },
  { paperId: 'heblinski-2020-trp', verdict: 'none', what: 'Seven terpenes did not change THC at TRP channels' },
  { paperId: 'dvorakova-2022-neurons', verdict: 'none', what: 'Four of five terpenes had no notable effect at CB1 in nerve cells' },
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
    seen: 'Worse speed control and more errors on a divided-attention task',
    notShown: 'Effects of the amounts in cannabis, or on a real road',
    cites: ['johnson-2023-myrcene-driving'],
  },
]

/** All three were measured in the same study, so the comparison is like for like. */
export const QUIZ_STRAINS = ['bubba-kush', 'sour-diesel', 'purple-urkle'] as const
