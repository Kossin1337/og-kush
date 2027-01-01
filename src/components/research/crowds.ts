/** Who or what a study rests on, as pictures: one toy figure for every person, or the animals, the cells, the papers. */
import { type LibraryPaper, type Subject, subjectOf } from '@/lib/paperFilters'
import type { PaperResult } from '@/lib/paperResult'
import { terpeneColor } from '@/lib/terpeneColors'
import { fieldOf } from '../terpenes/ink'

/** The people behind a paper. Every number stands in our entry of it, see tests/figures.test.ts. */
export interface Crowd {
  /** Null when the summary we could read does not say. */
  n: number | null
  /** Percent of them the result is about, by terpene where that differs. They get another colour. */
  share?: number | Record<string, number>
  /** The same as a count. */
  marked?: number
  /** Who they are, after the number: "men". */
  who?: string
  /** What sets the coloured ones apart: "reacted". */
  did?: string
}

/** Findings that rest on a report and a later review of all such reports, by their papers. Every page words it the same. */
export const TOGETHER: Record<string, string> = {
  'henley-2007-gynecomastia,hawkins-2020-lavender-endocrine': '3 boys, 11 reported children in all',
}

const SKIN = { who: 'skin patients', did: 'reacted' }

export const CROWDS: Record<string, Crowd> = {
  // Trials and tests in people
  'johnson-2023-myrcene-driving': { n: 10, who: 'men' },
  'spindle-2024-limonene-thc': { n: 20, marked: 12, who: 'adults', did: 'got the large dose' },
  'miller-2013-limonene-breast': { n: 43, who: 'women' },
  'falk-filipsson-1993-limonene-inhalation': { n: null },
  'falk-1990-pinene-uptake': { n: null },
  'morrison-2019-cbd-epilepsy-medicines': { n: null },
  'audrain-2014-oxidized-terpenes-allergy': { n: 4731, share: { limonene: 5, linalool: 5.9 }, ...SKIN },
  'hagvall-2018-oxidized-geraniol': { n: 1476, share: 8, ...SKIN },
  'alizadeh-2022-bcp-food-addiction': { n: 52, who: 'women' },
  'shim-2019-bcp-hpylori': { n: 66 },
  'hoferl-2006-linalool-stress': { n: 24, who: 'volunteers' },
  'henley-2007-gynecomastia': { n: 3, who: 'boys' },
  'pinene-thc-2025-memory': { n: 19, who: 'adults' },
  'ikei-2016-pinene-hrv': { n: 13, who: 'students' },
  'ricci-2022-geraniol-ibs': { n: 56 },
  'worth-2009-cineole-copd': { n: 242, who: 'people with COPD' },
  'juergens-2003-cineole-asthma': { n: 32, who: 'people with asthma' },
  'wang-2017-borneol-analgesia': { n: 122, who: 'patients' },
  'wang-2025-cbd-terpenes-sleep': { n: 125 },
  'gilbert-2018-aroma-perception': { n: 61, who: 'volunteers' },
  'plumb-2022-nose-knows': { n: 276, who: 'volunteers in one report' },
  'grimison-2024-cinv': { n: 147, who: 'patients' },
  'devinsky-2017-dravet': { n: 120, who: 'children and young adults' },
  'devinsky-2018-lennox-gastaut': { n: 225, who: 'children and adults' },
  'thiele-2018-lennox-gastaut': { n: 171 },
  'miller-2020-dravet': { n: 198, who: 'children' },
  'thiele-2021-tuberous-sclerosis': { n: 224 },
  'narayan-2024-cbd-insomnia': { n: 30, who: 'adults' },
  'suraev-2026-thc-cbd-sleep': { n: 20, who: 'adults' },
  'bonn-miller-2021-ptsd': { n: 80, who: 'veterans' },
  'gilman-2022-card-trial': { n: 186, who: 'adults' },
  'marcotte-2022-driving': { n: 191, who: 'regular users' },
  'arkell-2020-driving': { n: 26 },
  'florian-2025-cbd-liver': { n: 201, marked: 8, who: 'healthy adults', did: 'of the 151 on CBD had raised liver values' },
  'twelves-2021-nabiximols-glioblastoma': { n: 21 },
  'dujic-2024-cbd-blood-pressure': { n: 70 },
  'jadoon-2017-cbd-blood-pressure': { n: 9, who: 'healthy men' },
  'salcedo-2026-cbd-citalopram': { n: 20, who: 'healthy adults' },
  'anderson-2021-cbd-citalopram': { n: 6 },
  'baker-2018-breast-milk': { n: 8, who: 'mothers' },
  'geffrey-2015-clobazam-children': { n: 13, who: 'children' },
  'vanlandingham-2020-cbd-clobazam': { n: 20 },
  'ben-menachem-2020-stiripentol-valproate': { n: 34 },
  'engels-2007-cancer-drugs': { n: 24 },
  'parihar-2022-tamoxifen': { n: 1, who: 'woman' },
  // Watched, asked or counted
  'okey-2023-indica-sativa-effects': { n: 101, who: 'regular users' },
  'baron-2018-headache-strains': { n: 2032, who: 'patients' },
  'di-forti-2019-psychosis': { n: 2138, marked: 901, did: 'with a first psychosis' },
  'meier-2012-iq': { n: 1037 },
  'jackson-2016-twins-iq': { n: 3066, who: 'twins' },
  'zhang-2015-cannabis-lung-cancer': { n: 5144, marked: 2159, did: 'with lung cancer' },
  'hadid-2024-immunotherapy': { n: 106 },
  'coschi-2025-immunotherapy': { n: 684, marked: 65, who: 'patients', did: 'took cannabinoids' },
  'keyhani-2025-veterans-heart': { n: 4285, who: 'veterans' },
  'reis-2017-cardia-heart': { n: 5113, who: 'young adults' },
  'mittleman-2001-heart-attack-trigger': { n: 3882 },
  'bertrand-2018-breast-milk': { n: 50, who: 'women' },
  'nidey-2026-breastfed-development': { n: 1520, who: 'babies' },
  'jeffers-2024-heart-survey': { n: 434104, who: 'adults' },
  'teraoka-2024-heart-rhythm': { n: 150554 },
  'lin-2022-heart-rhythm': { n: 132834 },
  // Reviews that say how many people they cover
  'dold-2023-silexan-meta': { n: 1213, who: 'people in five trials' },
  'donelli-2019-lavender-meta': { n: 1682, who: 'people in pooled trials' },
  'chua-2013-terpene-stones': { n: 344, who: 'people in five trials' },
  'hawkins-2020-lavender-endocrine': { n: 11, who: 'children' },
  'wang-2021-chronic-pain': { n: 5174, who: 'adults in 32 trials' },
  'ates-2026-cochrane-neuropathic': { n: 2187, who: 'adults in 21 trials' },
  'filippini-2022-cochrane-ms': { n: 3763, who: 'people in 25 trials' },
  'aminilari-2022-sleep': { n: 5100, who: 'patients in 39 trials' },
  'wilson-2026-mental-health': { n: 2477, who: 'people in 54 trials' },
  'han-2024-cbd-anxiety': { n: 316, who: 'people in eight trials' },
  'gobbi-2019-adolescent': { n: 23317, who: 'people in 11 studies' },
  'asbridge-2012-collision': { n: 49411, who: 'people in nine studies' },
  'nachnani-2024-interactions': { n: 889, who: 'people in 31 reports' },
  'hindley-2020-thc-symptoms': { n: 331, who: 'people in 15 studies' },
}

const numbers = new Intl.NumberFormat('en-GB')

/** More figures than this would be dust, so then each one stands for more people. */
const MOST = 5500
export const peoplePerFigure = (n: number): number => [1, 10, 50, 100, 1000].find((each) => n / each <= MOST)!

const shareOf = ({ share }: Crowd, terpene?: string) => (typeof share === 'number' ? share : terpene ? share?.[terpene] : undefined)
export const markedIn = (crowd: Crowd, terpene?: string): number =>
  crowd.marked ?? Math.round(((shareOf(crowd, terpene) ?? 0) / 100) * (crowd.n ?? 0))

/** White people on dark ground, green ones on light ground, and green with red where the ground is nearly white. */
export type Tone = 'light' | 'dark' | 'pale'
/** The ground is the terpene's own colour, unless the result changes it. */
export const toneOn = (terpene: string, result: PaperResult | 'none'): Tone =>
  result === 'null' || result === 'safety' || result === 'none' || fieldOf(terpeneColor(terpene)).tone === 'light' ? 'light' : 'dark'

export interface Figure {
  /** Name of the file in public/figures, or null for the drawn molecule. */
  file: string | null
  /** What the picture shows or counts. */
  caption: string
  people?: { figures: number; marked: number; tone: Tone }
}

function crowdFigure(crowd: Crowd, tone: Tone, terpene?: string): Figure {
  const { n, who = 'people', marked, did } = crowd
  // One figure would read as a study of one person.
  if (n === null) return { file: SUBJECT_FIGURE.reviews, caption: 'The summary does not say how many people' }
  const each = peoplePerFigure(n)
  const figures = Math.round(n / each)
  const red = markedIn(crowd, terpene)
  // Without anybody marked, both light grounds get the same picture.
  const own = { figures, marked: red, tone: tone === 'pale' && red === 0 ? ('dark' as const) : tone }
  const percent = shareOf(crowd, terpene)
  const part = marked ? `${numbers.format(marked)} ${did}` : percent ? `${percent}% ${did}` : ''
  return {
    file: `people-${own.figures}${red ? `-${red}` : ''}-${own.tone}`,
    caption: [[`${numbers.format(n)} ${who}`, part].filter(Boolean).join(', '), each > 1 && `Each figure is ${numbers.format(each)} people`].filter(Boolean).join('. '),
    people: own,
  }
}

const animalsIn = (text: string) => [/\b(mice|mouse)\b/i.test(text), /\brats?\b/i.test(text)] as const

function thingFigure(subject: Subject, text: string, papers: Pick<LibraryPaper, 'plain' | 'finding'>[]): Figure {
  if (subject === 'animals') {
    // Read from the words, so a mouse never stands in for a rat.
    const own = animalsIn(text)
    const [mice, rats] = own.some(Boolean) ? own : animalsIn(papers.map(({ plain, finding }) => `${plain} ${finding}`).join(' '))
    return { file: mice && rats ? 'mouse-rat' : rats ? 'rat' : 'mouse', caption: mice && rats ? 'Mice and rats' : rats ? 'Rats' : 'Mice' }
  }
  if (subject === 'reviews') return { file: 'papers', caption: 'A summary of other papers' }
  return { file: subject === 'cells' ? 'dish' : null, caption: '' }
}

/** What stands beside a finding on a terpene's page. */
export function figureFor(
  { subject, text, papers, outcome }: { subject: Subject; text: string; papers: LibraryPaper[]; outcome: PaperResult | 'untested' },
  terpene: string,
): Figure {
  const crowd = CROWDS[papers[0]?.id ?? '']
  if (subject === 'people' && crowd) {
    const figure = crowdFigure(crowd, toneOn(terpene, outcome === 'untested' ? 'measured' : outcome), terpene)
    return { ...figure, caption: TOGETHER[papers.map(({ id }) => id).join()] ?? figure.caption }
  }
  return thingFigure(subject, text, papers)
}

/** What stands on a paper's own page, on nearly white ground. */
export function paperFigure(paper: LibraryPaper): Figure {
  const crowd = CROWDS[paper.id]
  if (crowd) return crowdFigure(crowd, 'pale', typeof crowd.share === 'object' ? Object.keys(crowd.share)[0] : undefined)
  const subject = paper.evidenceLevel.endsWith('review') ? 'reviews' : subjectOf(paper)
  return subject === 'chemistry' ? { file: 'flask', caption: '' } : thingFigure(subject, `${paper.plain} ${paper.finding}`, [paper])
}

/** Wider than tall, so there is air above and below it in its square picture. */
export const isWide = ({ file, people }: Figure): boolean => (people ? people.figures > 8 : file !== null && /mouse|rat/.test(file))

/** The general picture of a kind of study. */
export const SUBJECT_FIGURE: Record<Subject, string> = {
  people: 'people-1-dark',
  reviews: 'papers',
  animals: 'mouse',
  cells: 'dish',
  chemistry: 'flask',
}
/** The same on dark ground, where a green person would sink. */
export const onDark = (subject: Subject): string => (subject === 'people' ? 'people-1-light' : SUBJECT_FIGURE[subject])
