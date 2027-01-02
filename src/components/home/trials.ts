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

/** Trials whose abstract does not say how many people took part, so they cannot be drawn. */
export const NO_COUNT = ['cury-2025-low-dose-alzheimer', 'woelk-2010-silexan-lorazepam', 'miranda-2026-thc-thinking']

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
  'kehrl-2004-cineole-sinusitis': { topic: 'Eucalyptol in sinus infection', people: [152] },
  'fischer-2013-cineole-bronchitis': { topic: 'Eucalyptol in bronchitis', people: [242] },
  'worth-2012-cineole-asthma': { topic: 'Eucalyptol in asthma, six months', people: [247] },
  'hu-2025-cineole-chronic-sinusitis': { topic: 'A terpene mix in sinus inflammation', people: [291] },
  'xu-2021-borneol-stroke': { topic: 'Borneol with a stroke medicine', people: [1165] },
  'romics-2011-terpenes-stone-fragments': { topic: 'Six terpenes and kidney stones, 12 weeks', people: [222] },
  'djaladat-2009-terpenes-stone-fragments': { topic: 'Six terpenes and kidney stones, 4 weeks', people: [100] },
  'baleka-mutombo-2019-terpene-spray-cervix': { topic: 'A plant oil spray for the cervix', people: [327] },
  'murina-2025-cbd-myrcene-gel': { topic: 'A CBD and myrcene gel for vulvar pain', people: [40] },
  'kasper-2025-silexan-depression': { topic: 'Lavender oil in depression', people: [498] },
  'seifritz-2021-silexan-abuse': { topic: 'Lavender oil as a drug of abuse', people: [40] },
  'moller-2021-silexan-driving': { topic: 'Lavender oil and driving', people: [50, 25] },
  'franco-2016-lavender-unscented': { topic: 'Lavender smell before surgery', people: [93] },
  'czakert-2024-citrus-pine': { topic: 'Plant oils at the dentist', people: [486] },
  'ho-2026-bcp-breath-hold': { topic: 'Caryophyllene and holding breath', people: [14] },
  'you-2024-shingles-pain': { topic: 'Linalool smell in nerve pain', people: [58] },
  'wachtel-2002-thc-vs-marijuana': { topic: 'Whole marijuana against pure THC', people: [12, 13], took: ['12 ate it', '13 smoked it'] },
  'zajicek-2003-cams-spasticity': { topic: 'Cannabis capsules for stiff muscles', people: [630] },
  'zajicek-2013-cupid-progression': { topic: 'THC in multiple sclerosis, three years', people: [493] },
  'bethoux-2024-nabiximols-muscle-tone': { topic: 'THC and CBD spray for stiff legs', people: [68] },
  'muller-vahl-2023-tics': { topic: 'THC and CBD spray for tics', people: [97] },
  'mosley-2023-tourette': { topic: 'THC and CBD oil in Tourette syndrome', people: [22] },
  'schuster-2026-acute-migraine': { topic: 'Inhaled cannabis in migraine', people: [73] },
  'pini-2012-nabilone-overuse-headache': { topic: 'Nabilone in overuse headache', people: [30] },
  'naftali-2021-crohns-oil': { topic: 'CBD and THC oil in Crohn’s disease', people: [56] },
  'van-orten-luiten-2022-cbd-gum-ibs': { topic: 'CBD gum in irritable bowel', people: [32] },
  'beal-1995-dronabinol-aids': { topic: 'THC for appetite in AIDS', people: [139] },
  'strasser-2006-cancer-appetite': { topic: 'Extract or THC for appetite in cancer', people: [243] },
  'jadoon-2016-type-2-diabetes': { topic: 'CBD and THCV in diabetes', people: [62] },
  'abrams-2007-vapour-smoke': { topic: 'Vapour against smoke', people: [18] },
  'aran-2021-autism': { topic: 'Cannabis extract in autism', people: [150] },
  'silva-junior-2024-autism': { topic: 'CBD extract in autism, Brazil', people: [31, 29], took: ['31 took the extract', '29 took placebo, drawn as outlines'], placebo: true },
  'trauner-2026-autism-boys': { topic: 'CBD in boys with autism', people: [39] },
  'parrella-2026-autism-cbd': { topic: 'CBD oil with terpenes in autism', people: [29] },
  'keating-2026-autism': { topic: 'CBDA extract in autism', people: [26, 28], took: ['26 took the extract', '28 took placebo, drawn as outlines'], placebo: true },
  'jetly-2015-nabilone-nightmares': { topic: 'Nabilone for nightmares', people: [10] },
  'bogenschutz-2026-cbd-alcohol-ptsd': { topic: 'CBD, alcohol and PTSD', people: [27, 30] },
  'lintzeris-2019-nabiximols-dependence': { topic: 'THC and CBD spray to cut down', people: [61, 67], took: ['61 used the spray', '67 took placebo, drawn as outlines'], placebo: true },
  'zamarripa-2026-edibles-alcohol': { topic: 'Edibles and alcohol in a driving simulator', people: [25] },
  'hartman-2015-cannabis-alcohol-weaving': { topic: 'Cannabis, alcohol and weaving', people: [18] },
  'hartman-2015-thc-blood-alcohol': { topic: 'Alcohol and THC in the blood', people: [32] },
  'metrik-2026-cannabis-drinking': { topic: 'Cannabis and how much people drink', people: [157] },
  'tomida-2006-eye-pressure': { topic: 'THC and CBD on pressure in the eye', people: [6] },
  'lindner-2026-dronabinol-eye-blood-flow': { topic: 'THC and blood flow in glaucoma', people: [23] },
  'herrmann-2019-nabilone-alzheimer': { topic: 'Nabilone in Alzheimer’s disease', people: [39] },
  'rosenberg-2026-dronabinol-alzheimer': { topic: 'THC for agitation in Alzheimer’s disease', people: [75] },
  'beaulieu-2006-nabilone-after-surgery': { topic: 'Nabilone after an operation', people: [41] },
  'cooper-2017-nabiximols-adhd': { topic: 'THC and CBD spray in ADHD', people: [30] },
  'kasper-2014-silexan-paroxetine': { topic: 'Lavender oil in an anxiety disorder', people: [539] },
  'kasper-2016-silexan-anxiety-depression': { topic: 'Lavender oil in anxiety with depression', people: [318] },
  'kasper-2015-silexan-restlessness': { topic: 'Lavender oil in restlessness', people: [170] },
  'kasper-2010-silexan-anxiety-sleep': { topic: 'Lavender oil in anxiety with poor sleep', people: [221] },
  'seifritz-2019-silexan-sleep': { topic: 'Lavender oil, anxiety and sleep', people: [212] },
  'heger-mahn-2014-silexan-pill': { topic: 'Lavender oil and the contraceptive pill', people: [24] },
  'doroshyenko-2013-silexan-enzymes': { topic: 'Lavender oil and other medicines', people: [16] },
  'yamada-2023-bcp-smokers': { topic: 'Beta-caryophyllene and stiff arteries', people: [19] },
  'peters-2023-cbd-cbg-soreness': { topic: 'A CBD powder after hard exercise', people: [40] },
  'matthys-2000-terpenes-bronchitis': { topic: 'Three terpenes in acute bronchitis', people: [676] },
  'meister-1999-terpenes-chronic-bronchitis': { topic: 'Terpenes in chronic bronchitis', people: [246] },
  'amora-silva-2019-bisabolol-mouthwash': { topic: 'Bisabolol mouthwash after surgery', people: [30] },
  'solovastru-2015-bisabolol-ulcers': { topic: 'Bisabolol spray on leg wounds', people: [29] },
  'liu-2024-parkinson-cbd-thc': { topic: 'CBD with a little THC in Parkinson’s disease', people: [31, 30], took: ['31 took the oil', '30 took placebo, drawn as outlines'], placebo: true },
  'kubota-2026-parkinson-pain-oil': { topic: 'CBD oil for pain in Parkinson’s disease', people: [101] },
  'peball-2020-nabilone-parkinson': { topic: 'Nabilone in Parkinson’s disease', people: [47] },
  'longardner-2025-essential-tremor': { topic: 'THC and CBD for essential tremor', people: [7] },
  'santos-de-alencar-2021-cbd-tremor': { topic: 'One dose of CBD for essential tremor', people: [19] },
  'lopez-sendon-moreno-2016-huntington': { topic: 'THC and CBD spray in Huntington’s disease', people: [26] },
  'silkiss-2023-cbd-eyelid-spasm': { topic: 'CBD for eyelid spasms', people: [12] },
  'hurd-2019-cbd-heroin-craving': { topic: 'CBD and craving for heroin', people: [42] },
  'london-2025-cbd-with-buprenorphine': { topic: 'CBD in treatment for opioid addiction', people: [18, 12], took: ['18 took CBD', '12 took placebo, drawn as outlines'], placebo: true },
  'gao-2022-cbd-aspartame-eczema': { topic: 'CBD on the skin in eczema', people: [57] },
  'roongpisuthipong-2026-cbd-oil-psoriasis': { topic: 'CBD oil in psoriasis', people: [28] },
  'anumas-2024-cream-dialysis-itch': { topic: 'A cannabis cream for itching', people: [60] },
  'spindle-2018-vapour-smoke': { topic: 'Vapour against smoke, same amount of THC', people: [17] },
  'smith-2025-thcv-weight': { topic: 'THCV and CBD strips and weight', people: [44] },
  'anelli-2026-cbd-endometriosis': { topic: 'CBD oil in endometriosis', people: [102] },
  'haramshahi-2024-lavender-menopause': { topic: 'Lavender oil in menopause', people: [72] },
  'chesney-2025-cbd-before-cannabis': { topic: 'CBD before cannabis in schizophrenia', people: [30] },
  'ruberto-2021-haloperidol-vomiting': { topic: 'Medicines for vomiting from cannabis', people: [30] },
  'dean-2020-capsaicin-vomiting': { topic: 'Chili cream for vomiting from cannabis', people: [17, 13], took: ['17 got the chili cream', '13 took placebo, drawn as outlines'], placebo: true },
  'ahmed-2014-thc-tablet-older': { topic: 'THC tablets in older adults', people: [12] },
  'nielsen-2025-older-poor-appetite': { topic: 'Cannabis medicine for poor appetite in old age', people: [17] },
  'scarborough-2026-advanced-cancer-liver': { topic: 'Liver values in people with cancer on CBD', people: [287] },
  'spindle-2021-eaten-vaped-thc': { topic: 'THC eaten or inhaled', people: [20] },
  'gorbenko-2025-selonabant-thc': { topic: 'A drug that blocks THC', people: [85] },
  'morgan-2013-cbd-inhaler-smokers': { topic: 'A CBD inhaler for people who smoke', people: [24] },
  'hindocha-2018-cbd-withdrawal': { topic: 'CBD and the pull of cigarettes', people: [30] },
  'hindocha-2017-joint-with-tobacco': { topic: 'Joints with and without tobacco', people: [24] },
  'pinto-2024-cbd-bipolar-depression': { topic: 'CBD in bipolar depression', people: [35] },
  'chrepa-2024-cbd-toothache': { topic: 'CBD for toothache', people: [61] },
  'jirasek-2024-cbd-gum-gel': { topic: 'A CBD gel for gum disease', people: [90] },
  'umpreecha-2023-cbd-mouth-ulcers': { topic: 'CBD on mouth ulcers', people: [69] },
  'xie-2010-limonene-toothpaste': { topic: 'Limonene in toothpaste', people: [408] },
  'cheung-2024-cycling-thc': { topic: 'THC and cycling power', people: [14] },
  'ewell-2022-thc-edible-cycling': { topic: 'A THC edible before cycling', people: [9] },
  'elias-2026-daily-steps-heartbeat': { topic: 'Cannabis days against days without', people: [108] },
  'sahinovic-2025-cbd-runners': { topic: 'CBD in trained runners', people: [25] },
  'crossland-2022-cbd-women-athletes': { topic: 'CBD and sore muscles in women', people: [24] },
  'stauffer-2026-cbd-muscle-injury': { topic: 'CBD and sore muscles', people: [29] },
  'gillham-2026-cbd-doping-test': { topic: 'CBD and doping tests', people: [31, 5], took: ['31 used the CBD product', '5 took placebo, drawn as outlines'], placebo: true },
  'wang-2026-borneol-thrombectomy': { topic: 'Borneol in a drip after a stroke', people: [1362] },
  'fu-2024-borneol-tablet-stroke': { topic: 'Borneol in a tablet after a stroke', people: [914] },
  'wang-2026-cilostazol-borneol-stroke': { topic: 'Cilostazol with borneol after a stroke', people: [300] },
  'xu-2019-borneol-stroke-doses': { topic: 'Three doses with borneol after a stroke', people: [385] },
  'sima-2025-cineole-nasal-polyps': { topic: 'Eucalyptol capsules after polyp surgery', people: [174] },
  'kim-2014-cineole-before-injection': { topic: 'The smell of eucalyptol before an injection', people: [62] },
  'pfaar-2023-plant-oil-capsules-sinus': { topic: 'Plant oils for a sinus infection', people: [463] },
  'dreher-2025-plant-oil-capsules-covid': { topic: 'Plant oils for cough with COVID-19', people: [121] },
  'seol-2016-linalool-carpal-tunnel': { topic: 'The smell of linalool and the blood', people: [37] },
  'amalraj-2020-bcp-muscle-soreness': { topic: 'Beta-caryophyllene and sore muscles', people: [20] },
  'pei-2024-bcp-linalool-stress': { topic: 'Two terpene scents and stress', people: [48] },
  'zamarripa-2025-delta-8-eaten': { topic: 'Delta-8-THC in a brownie', people: [19] },
  'spindle-2025-delta-8-vaped': { topic: 'Delta-8-THC as vapour', people: [20] },
  'lavender-2026-cbn-insomnia': { topic: 'CBN for insomnia', people: [20] },
  'bonn-miller-2024-cbn-sleep': { topic: 'CBN for a week', people: [293] },
  'kolobaric-2024-cbn-melatonin': { topic: 'CBN or melatonin for sleep', people: [1020] },
  'saleska-2024-cbn-cbc-sleep': { topic: 'CBN and CBC added to CBD', people: [1793] },
  'wolinsky-2026-cbg-doses': { topic: 'Single doses of CBG', people: [12] },
  'cuttler-2024-cbg-anxiety': { topic: 'CBG and anxiety', people: [34] },
  'emerson-2026-cbg-veterans-sleep': { topic: 'CBG for sleep in veterans', people: [63] },
  'peters-2023-thcv-doses': { topic: 'Single doses of THCV', people: [18] },
  'brodie-2021-cbdv-seizures': { topic: 'CBDV against seizures', people: [162] },
  'narang-2023-cbd-kidney-stone-surgery': { topic: 'CBD after a stone operation', people: [90] },
  'kavia-2010-nabiximols-bladder-ms': { topic: 'A THC and CBD spray for the bladder', people: [135] },
  'kliuk-ben-bassat-2023-dialysis-pain': { topic: 'Cannabis oil on dialysis', people: [15] },
  'crippa-2022-cbd-covid-trial': { topic: 'CBD for COVID-19', people: [91] },
  'abrams-2003-hiv-viral-load': { topic: 'Cannabis and the amount of HIV', people: [67] },
  'couton-2026-hiv-cbd': { topic: 'CBD in people with HIV', people: [80] },
  'ertl-2024-thc-cbd-brain-networks': { topic: 'THC and CBD in a brain scanner', people: [46] },
  'maas-2006-dexanabinol-head-injury': { topic: 'A synthetic cannabinoid after a head injury', people: [861] },
  'baumer-2023-teen-sleep-after-stopping': { topic: 'Sleep after stopping cannabis', people: [116] },
  'cooke-2021-teen-mood-after-stopping': { topic: 'Mood after stopping cannabis', people: [179] },
  'schuster-2025-teen-thinking-after-stopping': { topic: 'Thinking after stopping cannabis', people: [120] },
  'notcutt-2012-spray-after-years': { topic: 'A THC and CBD spray after years of use', people: [36] },
  'taylor-2020-stopping-cbd': { topic: 'Stopping CBD suddenly', people: [30] },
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
