/**
 * The pages "What do we know about cannabis and …?". Every sentence names its papers in data/papers.json or is a note
 * about our own library, and tests check that its numbers stand in those papers. No advice, no strains, no doses to take.
 */

export interface Cited {
  text: string
  cites: [string, ...string[]]
}
/** About what our library holds. Never a finding, so it has no numbers. */
export interface LibraryNote {
  note: string
  /** The drawing of this topic says it already, with every item on its own. */
  drawn?: true
}
export type Line = Cited | LibraryNote

export interface TopicStudy {
  id: string
  /** What this paper adds to this question, with its most important limit. */
  text: string
  /** It counted something close to the topic, which its outcome in the data names. Listed on its own, never drawn as a result. */
  beside?: true
  /** The paper also tested cannabinoids, but what we tell here came from the terpene alone. */
  alone?: true
}

export interface TopicPage {
  slug: string
  /** Completes "Cannabis and …" and "What do we know about cannabis and …?". */
  name: string
  /** The honest answer, in a sentence or two. */
  answer: [Line, ...Line[]]
  people: TopicStudy[]
  /** Animals, cells and reviews of them. */
  lab: TopicStudy[]
  gaps: Line[]
  safety: Cited[]
  /** What to do at once, before anything else on the page. Never about treatment, only whom to call. */
  urgent?: string
  /** What is known here is mostly harm, so that comes first. */
  harmsFirst?: true
  /** Topics worth reading next. */
  next: string[]
}

/**
 * How many people a paper reports on as a whole. What a page draws for one outcome of a large review comes from `outcomes`
 * in the data, never from here. Where a review gives only the number of its studies or reports, that is used
 * instead. Every number stands in the paper's entry.
 */
export const TOOK_PART: Record<string, { count: number; of: 'people' | 'studies' | 'reports' | 'reviews' }> = {
  'alizadeh-2022-bcp-food-addiction': { count: 52, of: 'people' },
  'aminilari-2022-sleep': { count: 5100, of: 'people' },
  'anderson-2021-cbd-citalopram': { count: 6, of: 'people' },
  'arkell-2020-driving': { count: 26, of: 'people' },
  'asbridge-2012-collision': { count: 49411, of: 'people' },
  'ates-2026-cochrane-neuropathic': { count: 2187, of: 'people' },
  'baker-2018-breast-milk': { count: 8, of: 'people' },
  'baron-2018-headache-strains': { count: 2032, of: 'people' },
  'bertrand-2018-breast-milk': { count: 50, of: 'people' },
  'bonn-miller-2021-ptsd': { count: 80, of: 'people' },
  'cogan-2026-entourage-clinical': { count: 32, of: 'reports' },
  'coschi-2025-immunotherapy': { count: 684, of: 'people' },
  'devinsky-2017-dravet': { count: 120, of: 'people' },
  'devinsky-2018-lennox-gastaut': { count: 225, of: 'people' },
  'di-forti-2019-psychosis': { count: 2138, of: 'people' },
  'dold-2023-silexan-meta': { count: 5, of: 'studies' },
  'donelli-2019-lavender-meta': { count: 1682, of: 'people' },
  'dujic-2024-cbd-blood-pressure': { count: 70, of: 'people' },
  'engels-2007-cancer-drugs': { count: 24, of: 'people' },
  'filippini-2022-cochrane-ms': { count: 3763, of: 'people' },
  'florian-2025-cbd-liver': { count: 201, of: 'people' },
  'ghasemiesfe-2019-cannabis-cancer': { count: 25, of: 'studies' },
  'geffrey-2015-clobazam-children': { count: 13, of: 'people' },
  'gilman-2022-card-trial': { count: 186, of: 'people' },
  'gobbi-2019-adolescent': { count: 23317, of: 'people' },
  'grimison-2024-cinv': { count: 147, of: 'people' },
  'morrison-2019-cbd-epilepsy-medicines': { count: 77, of: 'people' },
  'hadid-2024-immunotherapy': { count: 105, of: 'people' },
  'han-2024-cbd-anxiety': { count: 316, of: 'people' },
  'hindley-2020-thc-symptoms': { count: 331, of: 'people' },
  'hoferl-2006-linalool-stress': { count: 24, of: 'people' },
  'jackson-2016-twins-iq': { count: 3066, of: 'people' },
  'jadoon-2017-cbd-blood-pressure': { count: 9, of: 'people' },
  'jeffers-2024-heart-survey': { count: 434104, of: 'people' },
  'johnson-2023-myrcene-driving': { count: 10, of: 'people' },
  'juergens-2003-cineole-asthma': { count: 32, of: 'people' },
  'karimi-2026-cannabis-lung-cancer': { count: 6, of: 'studies' },
  'sidney-1997-cannabis-cancer': { count: 64855, of: 'people' },
  'keyhani-2025-veterans-heart': { count: 4285, of: 'people' },
  'lin-2022-heart-rhythm': { count: 23561884, of: 'people' },
  'lo-2025-pregnancy': { count: 51, of: 'studies' },
  'marcotte-2022-driving': { count: 191, of: 'people' },
  'mccartney-2021-impairment': { count: 80, of: 'reports' },
  'meier-2012-iq': { count: 1037, of: 'people' },
  'miller-2013-limonene-breast': { count: 43, of: 'people' },
  'miller-2020-dravet': { count: 198, of: 'people' },
  'mittleman-2001-heart-attack-trigger': { count: 3882, of: 'people' },
  'nachnani-2024-interactions': { count: 889, of: 'people' },
  'narayan-2024-cbd-insomnia': { count: 30, of: 'people' },
  'nidey-2026-breastfed-development': { count: 1520, of: 'people' },
  'parihar-2022-tamoxifen': { count: 1, of: 'people' },
  'petrilli-2022-potency': { count: 20, of: 'studies' },
  'pinene-thc-2025-memory': { count: 19, of: 'people' },
  'reis-2017-cardia-heart': { count: 5113, of: 'people' },
  'ricci-2022-geraniol-ibs': { count: 56, of: 'people' },
  'rogeberg-2016-crash-risk': { count: 21, of: 'studies' },
  'salcedo-2026-cbd-citalopram': { count: 40, of: 'people' },
  'shim-2019-bcp-hpylori': { count: 66, of: 'people' },
  'smith-2015-cochrane-cinv': { count: 23, of: 'studies' },
  'solmi-2023-umbrella': { count: 101, of: 'reviews' },
  'sorensen-2017-chs': { count: 183, of: 'reports' },
  'spindle-2024-limonene-thc': { count: 20, of: 'people' },
  'storck-2025-cardiovascular': { count: 24, of: 'studies' },
  'suraev-2026-thc-cbd-sleep': { count: 20, of: 'people' },
  'teraoka-2024-heart-rhythm': { count: 150554, of: 'people' },
  'theerasuwipakorn-2023-heart': { count: 20, of: 'studies' },
  'thiele-2018-lennox-gastaut': { count: 171, of: 'people' },
  'thiele-2021-tuberous-sclerosis': { count: 224, of: 'people' },
  'twelves-2021-nabiximols-glioblastoma': { count: 21, of: 'people' },
  'wang-2017-borneol-analgesia': { count: 122, of: 'people' },
  'vanlandingham-2020-cbd-clobazam': { count: 20, of: 'people' },
  'ben-menachem-2020-stiripentol-valproate': { count: 34, of: 'people' },
  'wang-2021-chronic-pain': { count: 5174, of: 'people' },
  'wang-2025-cbd-terpenes-sleep': { count: 125, of: 'people' },
  'wilson-2026-mental-health': { count: 2477, of: 'people' },
  'worth-2009-cineole-copd': { count: 242, of: 'people' },
  'zhang-2015-cannabis-lung-cancer': { count: 5144, of: 'people' },
  'shen-2026-lavender-sleep-meta': { count: 628, of: 'people' },
  'schuster-2026-acute-migraine': { count: 73, of: 'people' },
  'murina-2025-cbd-myrcene-gel': { count: 40, of: 'people' },
  'you-2024-shingles-pain': { count: 58, of: 'people' },
  'costa-oliveira-2026-migraine-review': { count: 1072, of: 'people' },
  'pini-2012-nabilone-overuse-headache': { count: 30, of: 'people' },
  'zhang-2021-overuse-headache': { count: 368, of: 'people' },
  'hamm-buiar-2026-spasticity-review': { count: 27, of: 'studies' },
  'zajicek-2003-cams-spasticity': { count: 630, of: 'people' },
  'bethoux-2024-nabiximols-muscle-tone': { count: 68, of: 'people' },
  'zajicek-2013-cupid-progression': { count: 493, of: 'people' },
  'fernandes-2026-parkinson-review': { count: 7, of: 'studies' },
  'muller-vahl-2023-tics': { count: 97, of: 'people' },
  'mosley-2023-tourette': { count: 22, of: 'people' },
  'guo-2020-aromatherapy-surgery-meta': { count: 1717, of: 'people' },
  'franco-2016-lavender-unscented': { count: 93, of: 'people' },
  'czakert-2024-citrus-pine': { count: 486, of: 'people' },
  'kasper-2025-silexan-depression': { count: 498, of: 'people' },
  'aviram-2026-ptsd-review': { count: 3598, of: 'people' },
  'bogenschutz-2026-cbd-alcohol-ptsd': { count: 57, of: 'people' },
  'jetly-2015-nabilone-nightmares': { count: 10, of: 'people' },
  'wilkinson-2015-ptsd-veterans': { count: 2276, of: 'people' },
  'metrik-2022-ptsd-veterans': { count: 361, of: 'people' },
  'kafil-2018-cochrane-crohns': { count: 93, of: 'people' },
  'naftali-2021-crohns-oil': { count: 56, of: 'people' },
  'kafil-2018-cochrane-colitis': { count: 92, of: 'people' },
  'mbachi-2019-crohns-hospital': { count: 615, of: 'people' },
  'van-orten-luiten-2022-cbd-gum-ibs': { count: 32, of: 'people' },
  'beal-1995-dronabinol-aids': { count: 139, of: 'people' },
  'lutge-2013-cochrane-hiv': { count: 7, of: 'studies' },
  'strasser-2006-cancer-appetite': { count: 243, of: 'people' },
  'spanagel-2021-appetite-sleep-review': { count: 1974, of: 'people' },
  'alshaarawy-2019-body-weight': { count: 33000, of: 'people' },
  'jadoon-2016-type-2-diabetes': { count: 62, of: 'people' },
  'riera-2025-autism-review': { count: 4, of: 'studies' },
  'aran-2021-autism': { count: 150, of: 'people' },
  'keating-2026-autism': { count: 54, of: 'people' },
  'silva-junior-2024-autism': { count: 60, of: 'people' },
  'trauner-2026-autism-boys': { count: 39, of: 'people' },
  'parrella-2026-autism-cbd': { count: 29, of: 'people' },
  'tadesse-2024-pregnancy-autism': { count: 14, of: 'studies' },
  'moller-2021-silexan-driving': { count: 75, of: 'people' },
  'ghasemiesfe-2018-cannabis-lungs': { count: 22, of: 'studies' },
  'rustagi-2026-asthma-copd': { count: 379049, of: 'people' },
  'hancox-2022-lung-function': { count: 881, of: 'people' },
  'pletcher-2012-lung-function': { count: 5115, of: 'people' },
  'stefani-2020-collapsed-lung': { count: 112, of: 'people' },
  'blount-2020-evali-vitamin-e': { count: 150, of: 'people' },
  'abrams-2007-vapour-smoke': { count: 18, of: 'people' },
  'bahji-2020-withdrawal': { count: 23518, of: 'people' },
  'spiga-2025-cochrane-medicines-dependence': { count: 37, of: 'studies' },
  'lintzeris-2019-nabiximols-dependence': { count: 128, of: 'people' },
  'gates-2016-cochrane-talking-treatment': { count: 23, of: 'studies' },
  'myran-2023-edibles-children': { count: 581, of: 'people' },
  'tweet-2023-edibles-children': { count: 7043, of: 'people' },
  'richards-2017-children-ingestion': { count: 3582, of: 'people' },
  'cohen-2023-severe-children': { count: 138, of: 'people' },
  'schmidt-2025-california-children': { count: 1695, of: 'people' },
  'kehrl-2004-cineole-sinusitis': { count: 152, of: 'people' },
  'fischer-2013-cineole-bronchitis': { count: 242, of: 'people' },
  'worth-2012-cineole-asthma': { count: 247, of: 'people' },
  'hu-2025-cineole-chronic-sinusitis': { count: 291, of: 'people' },
  'vigushin-1998-limonene-cancer-phase1': { count: 42, of: 'people' },
  'zamarripa-2026-edibles-alcohol': { count: 25, of: 'people' },
  'simmons-2022-cannabis-alcohol-driving': { count: 1725, of: 'people' },
  'hartman-2015-thc-blood-alcohol': { count: 32, of: 'people' },
  'hartman-2015-cannabis-alcohol-weaving': { count: 18, of: 'people' },
  'metrik-2026-cannabis-drinking': { count: 157, of: 'people' },
  'subbaraman-2018-alcohol-treatment': { count: 1205, of: 'people' },
  'dunn-2019-cutting-down-both': { count: 198, of: 'people' },
  'dhivagaran-2026-eye-pressure-review': { count: 99, of: 'people' },
  'tomida-2006-eye-pressure': { count: 6, of: 'people' },
  'flach-2002-thc-glaucoma-program': { count: 9, of: 'people' },
  'lindner-2026-dronabinol-eye-blood-flow': { count: 23, of: 'people' },
  'bosnjak-kuharic-2021-cochrane-dementia': { count: 126, of: 'people' },
  'herrmann-2019-nabilone-alzheimer': { count: 39, of: 'people' },
  'rosenberg-2026-dronabinol-alzheimer': { count: 75, of: 'people' },
  'ishrat-2026-dementia-risk': { count: 64847, of: 'people' },
  'myran-2025-cannabis-hospital-dementia': { count: 16275, of: 'people' },
  'ding-2026-memory-complaints-women': { count: 15378, of: 'people' },
  'gundersen-2015-sperm-young-men': { count: 1215, of: 'people' },
  'nassan-2019-sperm-fertility-clinic': { count: 662, of: 'people' },
  'belladelli-2022-infertile-men': { count: 2074, of: 'people' },
  'thistle-2017-testosterone': { count: 1577, of: 'people' },
  'pizzol-2019-erectile-dysfunction': { count: 3395, of: 'people' },
  'wise-2018-trying-to-conceive': { count: 4194, of: 'people' },
  'mumford-2021-trying-after-loss': { count: 1228, of: 'people' },
  'harlow-2021-fathers-miscarriage': { count: 3070, of: 'people' },
  'nassan-2019-fertility-treatment': { count: 421, of: 'people' },
  'duval-2025-thc-eggs': { count: 152, of: 'people' },
  'potnuru-2023-surgery-complications': { count: 12422, of: 'people' },
  'goel-2020-surgery-heart-attack': { count: 27206, of: 'people' },
  'zhang-2021-surgery-outcomes': { count: 1676, of: 'people' },
  'baker-2025-propofol-review': { count: 2268, of: 'people' },
  'ratajczak-2026-anaesthetic-dose': { count: 341199, of: 'people' },
  'king-2026-pain-after-surgery': { count: 42, of: 'studies' },
  'yee-2026-cancer-surgery': { count: 64, of: 'people' },
  'beaulieu-2006-nabilone-after-surgery': { count: 41, of: 'people' },
  'turan-2024-joint-replacement': { count: 19, of: 'studies' },
  'varela-2026-cochrane-insomnia': { count: 537, of: 'people' },
  'walitt-2016-cochrane-fibromyalgia': { count: 72, of: 'people' },
  'cooper-2017-nabiximols-adhd': { count: 30, of: 'people' },
  'di-ciano-2024-older-drivers': { count: 31, of: 'people' },
  'kasper-2014-silexan-paroxetine': { count: 539, of: 'people' },
  'seifritz-2019-silexan-sleep': { count: 212, of: 'people' },
  'kasper-2016-silexan-anxiety-depression': { count: 318, of: 'people' },
  'peters-2023-cbd-cbg-soreness': { count: 40, of: 'people' },
  'hatav-2025-pain-prediction': { count: 329, of: 'people' },
}

/**
 * How many of the people a topic page draws got placebo, or no cannabis. They become thin outlines. Null: a comparison
 * group of a size we could not find out, so nobody may look treated. Trials in which everyone took everything in turn have
 * none. Every number stands in the paper's entry, where needed as the rest: 106 people, of whom 28 used cannabis.
 */
export const UNTREATED: Record<string, { count: number; rest?: number } | null> = {
  'shim-2019-bcp-hpylori': { count: 33 },
  'twelves-2021-nabiximols-glioblastoma': { count: 9 },
  'hadid-2024-immunotherapy': { count: 77, rest: 28 },
  'coschi-2025-immunotherapy': { count: 619, rest: 65 },
  'bonn-miller-2021-ptsd': null,
  'donelli-2019-lavender-meta': null,
  'filippini-2022-cochrane-ms': null,
  'han-2024-cbd-anxiety': null,
  'wang-2017-borneol-analgesia': null,
  'murina-2025-cbd-myrcene-gel': { count: 20 },
  'franco-2016-lavender-unscented': null,
  'alizadeh-2022-bcp-food-addiction': null,
  'you-2024-shingles-pain': { count: 14 },
  'guo-2020-aromatherapy-surgery-meta': null,
  'czakert-2024-citrus-pine': null,
  'naftali-2021-crohns-oil': { count: 26 },
  'aran-2021-autism': { count: 47 },
  'keating-2026-autism': { count: 28 },
  'silva-junior-2024-autism': { count: 29 },
  'bogenschutz-2026-cbd-alcohol-ptsd': null,
  'beal-1995-dronabinol-aids': null,
  'strasser-2006-cancer-appetite': { count: 48 },
  'jadoon-2016-type-2-diabetes': null,
  'kasper-2014-silexan-paroxetine': { count: 135 },
  'peters-2023-cbd-cbg-soreness': null,
}

/** Drawn with users and non-users alike, because the entry does not say how many used cannabis. The page says so. */
export const USERS_UNKNOWN = ['jackson-2016-twins-iq', 'meier-2012-iq', 'zhang-2015-cannabis-lung-cancer']

/** Counts that are two groups of the same paper added up, such as patients and the people they were compared with. */
export const ADDED_UP: Record<string, number[]> = {
  'di-forti-2019-psychosis': [901, 1237],
  'florian-2025-cbd-liver': [151, 50],
  'jackson-2016-twins-iq': [789, 2277],
  'salcedo-2026-cbd-citalopram': [20, 20],
  'zhang-2015-cannabis-lung-cancer': [2159, 2985],
  'blount-2020-evali-vitamin-e': [51, 99],
  'bogenschutz-2026-cbd-alcohol-ptsd': [27, 30],
  'moller-2021-silexan-driving': [50, 25],
  'vigushin-1998-limonene-cancer-phase1': [32, 10],
  'duval-2025-thc-eggs': [51, 101],
  'ishrat-2026-dementia-risk': [15841, 49006],
  'harlow-2021-fathers-miscarriage': [1535, 1535],
  'subbaraman-2018-alcohol-treatment': [206, 999],
  'potnuru-2023-surgery-complications': [6211, 6211],
  'zhang-2021-surgery-outcomes': [524, 1152],
}

export const TOPIC_PAGES: TopicPage[] = [
  {
    slug: 'sleep',
    name: 'sleep',
    answer: [
      {
        text: 'Cannabis medicines may improve sleep a little in people with chronic pain, pooled trials suggest.',
        cites: ['aminilari-2022-sleep', 'wang-2021-chronic-pain'],
      },
      { text: 'For insomnia itself, the newest Cochrane review found little or no effect that matters. It calls the evidence very uncertain.', cites: ['varela-2026-cochrane-insomnia'] },
      { text: 'CBD alone did no better than placebo for insomnia in a small trial.', cites: ['narayan-2024-cbd-insomnia'] },
    ],
    people: [
      { id: 'varela-2026-cochrane-insomnia', text: 'In 9 trials, people with insomnia slept 7.68 minutes longer on average, which could be chance. Side effects were more common than with placebo.' },
      {
        id: 'narayan-2024-cbd-insomnia',
        text: 'CBD every night for two weeks did not ease insomnia more than placebo. One objective measure, sleep efficiency, was better after two weeks.',
      },
      {
        id: 'suraev-2026-thc-cbd-sleep',
        text: 'One dose of THC with CBD shortened sleep by about 25 minutes, a borderline result, and dream sleep by about 34. It was a single night.',
      },
      {
        id: 'aminilari-2022-sleep',
        text: 'Cannabis medicines may improve sleep in people living with chronic pain, but the benefit is likely small. 8 percentage points more slept noticeably better than with placebo. In pain that was not from cancer, 19 points more had noticeably less disturbed sleep. 33 of the 39 trials were in people with chronic pain, so it says little about anyone else.',
      },
      {
        id: 'wang-2021-chronic-pain',
        text: 'In trials for chronic pain, sleep improved by a small to very small amount. The review says little about smoked or vaporized flower.',
      },
      {
        id: 'wilson-2026-mental-health',
        text: 'Insomnia may improve, but the certainty was low. 44% of the trials in this review had a high risk of bias.',
      },
      {
        id: 'gilman-2022-card-trial',
        text: 'Insomnia improved in people who got a medical cannabis card right away. Everyone knew their group, so expectations may have played a part.',
      },
      {
        id: 'wang-2025-cbd-terpenes-sleep',
        text: 'CBD with terpenes raised the share of deep and dream sleep by 1.3 percentage points, which is very little. People did not sleep longer. Nobody got CBD alone, so the terpenes cannot take the credit.',
      },
      { id: 'shen-2026-lavender-sleep-meta', text: 'People who smelled lavender oil or had it on their skin rated their sleep better than people who did not. This also held in the 4 of 11 trials with a placebo, but lavender has a smell that people recognize.' },
      { id: 'seifritz-2019-silexan-sleep', text: 'Anxious people slept better on lavender oil capsules, but almost only because they were less anxious.' },
    ],
    lab: [
      { id: 'do-vale-2002-myrcene', text: 'Myrcene and limonene lengthened sleep in mice that had been given a barbiturate. The doses were high.' },
      { id: 'yang-2016-pinene-sleep', text: 'Alpha-pinene helped mice fall asleep sooner and get more non-REM sleep.' },
      { id: 'ito-2013-terpinolene', text: 'Breathing terpinolene had a sedative effect in mice.' },
      {
        id: 'surendran-2021-myrcene-review',
        text: 'A review of myrcene found only two studies in people, both of inhaled plant oils that were less than 25% myrcene. It calls for trials.',
      },
    ],
    gaps: [
      { note: 'Whether smoked or vaporized flower helps anyone sleep. None of the trials in our library set out to answer that.' },
      { note: 'Whether myrcene, or any terpene alone, makes people sleepy.' },
      { note: 'What years of nightly use do to sleep.' },
    ],
    safety: [
      {
        text: 'Getting a medical cannabis card right away led to more cannabis use disorder within 12 weeks than waiting, 17.1% against 8.6%.',
        cites: ['gilman-2022-card-trial'],
      },
      {
        text: 'In sleep trials of 3 months or longer, dizziness was 29 percentage points more common than with placebo. Sleepiness, dry mouth, tiredness and nausea were 6 to 10 points more common.',
        cites: ['aminilari-2022-sleep'],
      },
      {
        text: 'After one dose of THC with CBD, people felt slightly sleepier the next day. Tests of alertness and simulated driving did not change.',
        cites: ['suraev-2026-thc-cbd-sleep'],
      },
    ],
    next: ['pain', 'anxiety', 'dependence'],
  },
  {
    slug: 'pain',
    name: 'pain',
    answer: [
      { text: 'Cannabis medicines eased chronic pain by a small to very small amount on average.', cites: ['wang-2021-chronic-pain'] },
      {
        text: 'For nerve pain, a review of trials found no clear evidence that they cut it in half.',
        cites: ['ates-2026-cochrane-neuropathic'],
      },
    ],
    people: [
      {
        id: 'ates-2026-cochrane-neuropathic',
        text: 'There was no clear evidence that medicines rich in THC, rich in CBD or balanced halve long-term nerve pain. That rests on 534 people for THC-rich medicines, 746 for balanced ones and 208 for CBD-rich ones.',
      },
      {
        id: 'gilman-2022-card-trial',
        text: 'Pain did not improve in people who got a medical cannabis card, compared with people who had to wait for one.',
      },
      {
        id: 'filippini-2022-cochrane-ms',
        text: 'What a cannabis medicine does to nerve pain in multiple sclerosis is uncertain. One small trial tested it. The review is clearer on stiff muscles, which the mouth spray nabiximols probably eases.',
      },
      {
        id: 'solmi-2023-umbrella',
        text: 'The review is highly certain that more people get a 30% drop in chronic pain with cannabis-based medicines. Another measure of pain relief showed no effect, and they also raise psychological distress.',
      },
      {
        id: 'shim-2019-bcp-hpylori',
        text: 'Stomach pain improved in people taking beta-caryophyllene by mouth. It is not clear whether it improved more than with placebo.',
      },
      {
        id: 'wang-2021-chronic-pain',
        text: 'Cannabis medicines that are not inhaled gave a small to very small improvement in chronic pain. Certainty was moderate to high.',
      },
      {
        id: 'wang-2017-borneol-analgesia',
        text: 'Borneol on the skin lowered pain after surgery by 32 points on a 100-point scale, against 20 with placebo. It was measured once, within the hour.',
      },
      {
        id: 'ricci-2022-geraniol-ibs',
        beside: true,
        text: 'More people with irritable bowel syndrome responded to capsules of ginger with some geraniol than to placebo. Nobody can say which part worked.',
      },
      {
        id: 'baron-2018-headache-strains',
        text: 'A quarter of the medical cannabis patients in an online survey used it for headache. Nobody was compared with them, so it cannot show that it helps.',
      },
      { id: 'schuster-2026-acute-migraine', text: 'Inhaled THC eased pain in more migraine attacks than placebo, 68.9% against 46.6% after two hours. It did not make the pain go away completely more often than placebo. Each kind was used for a single attack.' },
      { id: 'murina-2025-cbd-myrcene-gel', text: 'A gel of CBD and myrcene eased pain during sex more than placebo on one measure, but not on others. 40 women took part, and nobody got myrcene alone.' },
      { id: 'you-2024-shingles-pain', text: 'Nerve pain after shingles dropped more within minutes of smelling linalool than after plain almond oil. Only 15 people smelled it, once, and people could notice the scent.' },
      { id: 'walitt-2016-cochrane-fibromyalgia', text: 'This is about fibromyalgia. Two small trials of nabilone, a THC-like medicine, do not show convincingly that it helps. The review found no study of cannabis itself.' },
      { id: 'peters-2023-cbd-cbg-soreness', text: 'A powder with CBD, CBG, beta-caryophyllene and more did not clearly lower soreness in trained people. Sore muscles got a little less in the way of daily life on one day. Measured recovery did not differ.' },
      { id: 'hatav-2025-pain-prediction', text: 'Knowing what was in the cannabis helped a computer a little to guess who got relief. People who got relief had less bisabolol and eucalyptol, not more. It was a weak forecast, not a test of a terpene.' },
    ],
    lab: [
      {
        id: 'schwarz-2024-terpenes-pain',
        text: 'Injected terpenes eased nerve pain in mice for a while, and only geraniol clearly beat a dummy injection over the whole test. Given twice a day, the relief was gone by day 4.',
      },
      {
        id: 'schwarz-2025-terpene-blends',
        text: 'Terpene blends from cannabis reduced nerve pain in male mice and hardly at all in females.',
      },
      {
        id: 'surendran-2021-myrcene-review',
        text: 'A review of myrcene found signs of pain relief in animals and cells, but human evidence is lacking.',
      },
      { id: 'klauke-2014-bcp-pain', text: 'Beta-caryophyllene by mouth eased inflammatory and nerve pain in mice.' },
      {
        id: 'mcdougall-2022-myrcene-arthritis',
        alone: true,
        text: 'Myrcene injected near an inflamed knee eased pain in rats. Adding CBD worked no better.',
      },
      {
        id: 'alayoubi-2025-myrcene-neuropathic',
        text: 'Myrcene eased nerve pain in mice at high doses. Female mice came to avoid the place where they got it, a sign of an unpleasant effect.',
      },
      { id: 'gadotti-2021-camphene-bisabolol-pain', text: 'Camphene and bisabolol eased pain in mice for a short time. They were injected at the spine.' },
      { id: 'acha-2025-terpinolene-nerve-pain', text: 'Terpinolene eased nerve pain in mice caused by a cancer medicine. The abstract gives no doses.' },
      { id: 'macedo-2016-terpinolene-diclofenac', text: 'Terpinolene and a painkiller, each in an amount too small to work alone, eased pain in rats together.' },
    ],
    gaps: [
      { text: 'Whether any terpene in cannabis eases pain when a person inhales it. In the one trial we hold of an inhaled terpene, people smelled it once, and nobody got cannabis.', cites: ['you-2024-shingles-pain'] },
      { note: 'Whether one kind of cannabis flower works better for pain than another. No trial in our library compares them.' },
      { text: 'How smoked or vaporized flower compares. The largest review of trials says little about it.', cites: ['wang-2021-chronic-pain'] },
    ],
    safety: [
      {
        text: 'In trials shorter than 3 months, dizziness was 9 percentage points more common than with placebo. In trials of 3 months or longer it was 28 points.',
        cites: ['wang-2021-chronic-pain'],
      },
      { text: 'For nerve pain, THC-rich medicines may cause more side effects of the nervous system. The review calls that low certainty.', cites: ['ates-2026-cochrane-neuropathic'] },
    ],
    next: ['headache', 'muscle-spasms', 'sleep'],
  },
  {
    slug: 'headache',
    name: 'headache and migraine',
    answer: [
      { text: 'In one trial, inhaled cannabis with THC and CBD eased more migraine attacks than placebo within two hours. CBD alone did not.', cites: ['schuster-2026-acute-migraine'] },
      { text: 'Regular use is another matter. Among people with chronic migraine, those who used cannabis more often had headache from overusing medicines, and nobody knows which came first.', cites: ['zhang-2021-overuse-headache'] },
    ],
    people: [
      { id: 'schuster-2026-acute-migraine', text: 'Pain eased within two hours in 67.2% of attacks with THC and CBD, and in 46.6% with placebo. It was gone in 34.5% against 15.5%. Each kind was used for a single attack.' },
      { id: 'costa-oliveira-2026-migraine-review', text: 'A review found only 5 randomized trials on migraine, overuse headache and other pain. It is moderately sure about inhaled THC with CBD for a migraine attack, and very unsure about the THC-like medicine nabilone for overuse headache.' },
      { id: 'pini-2012-nabilone-overuse-headache', text: 'Nabilone lowered pain and painkiller use more than ibuprofen in headache from overusing painkillers, but headache days did not clearly differ. 26 people finished, and nobody got placebo.' },
      { id: 'zhang-2021-overuse-headache', text: '81% of cannabis users with chronic migraine also had headache from overusing medicines, against 41% of the others. Clinic records cannot show whether cannabis was the cause.' },
      { id: 'baron-2018-headache-strains', text: 'A quarter of the medical cannabis patients in an online survey used it for headache. Nobody was compared with them, so it cannot show that it helps.' },
    ],
    lab: [],
    gaps: [
      { text: 'What repeated use does to migraine over months. The trial of attacks did not study it.', cites: ['schuster-2026-acute-migraine'] },
      { note: 'Whether cannabis prevents migraine attacks. Our library holds no trial of that.' },
      { note: 'What it does for other kinds of headache, such as cluster headache. We hold no study of it yet.' },
    ],
    safety: [
      { text: 'An hour after inhaling THC, 36% felt euphoric. With THC and CBD together it was 29%, and with placebo 7%.', cites: ['schuster-2026-acute-migraine'] },
      { text: 'Among people with chronic migraine, the odds of overuse headache were 6.3 times as high in cannabis users. The true figure could lie anywhere from 3.56 to 11.1.', cites: ['zhang-2021-overuse-headache'] },
    ],
    next: ['pain', 'dependence', 'muscle-spasms'],
  },
  {
    slug: 'muscle-spasms',
    name: 'multiple sclerosis and muscle spasms',
    answer: [
      { text: 'Medicines with THC and CBD eased muscle stiffness in multiple sclerosis a little, when patients rated it themselves. When examiners scored the muscles, they often found no difference from placebo.', cites: ['hamm-buiar-2026-spasticity-review', 'zajicek-2003-cams-spasticity', 'bethoux-2024-nabiximols-muscle-tone'] },
      { text: 'A THC medicine did not slow the disease itself.', cites: ['zajicek-2013-cupid-progression'] },
    ],
    people: [
      { id: 'filippini-2022-cochrane-ms', text: 'The mouth spray nabiximols probably eases stiff muscles in the short term. That rests on 5 trials with 1,143 people.' },
      { id: 'hamm-buiar-2026-spasticity-review', text: 'The newest review puts the gain at 0.82 points on patients’ own rating scale and calls it modest. It rates the certainty as low, and most trials showed no steady gain in walking or daily tasks.' },
      { id: 'zajicek-2003-cams-spasticity', text: 'By examiners’ scores, cannabis extract and THC did no better than placebo in 630 people. By their own account, 61% and 60% felt less stiff, against 46% on placebo. Many could tell what they were taking.' },
      { id: 'bethoux-2024-nabiximols-muscle-tone', text: 'Three weeks of nabiximols did not lower muscle tone in the legs more than placebo, as examiners scored it. The trial did not count how stiff people felt as its main result.' },
      { id: 'zajicek-2013-cupid-progression', text: 'Three years of a THC medicine did not slow progressive multiple sclerosis. It was not a test of stiff muscles.' },
      { id: 'fernandes-2026-parkinson-review', text: 'This is about Parkinson’s disease. In 7 trials, cannabinoid medicines showed no clear benefit for movement, thinking or mood. The trials were few and short.' },
      { id: 'muller-vahl-2023-tics', text: 'This is about tics. 21.9% of people on nabiximols had clearly fewer tics, against 9.1% on placebo, too small a difference to prove that it works in a trial of 97 people.' },
      { id: 'mosley-2023-tourette', text: 'This is about severe Tourette syndrome. An oil with THC and CBD lowered tic scores by 8.9 points, against 2.5 with placebo. Only 22 people took part.' },
    ],
    lab: [],
    gaps: [
      { text: 'Whether smoked or vaporized cannabis eases stiff muscles. The newest review found only one trial of smoked cannabis.', cites: ['hamm-buiar-2026-spasticity-review'] },
      { note: 'Whether the gain that patients feel lasts for years. Our library holds no trial that followed stiff muscles for that long.' },
      { note: 'Whether any terpene plays a part. No study we hold tested that in people with multiple sclerosis.' },
    ],
    safety: [
      { text: 'Over three years of a THC medicine, 32% reported dizziness, against 7% on placebo. Trouble with thinking or perception was reported by 30%, against 4%.', cites: ['zajicek-2013-cupid-progression'] },
      { text: 'In Parkinson’s disease, confusion was 4.44 times as likely with cannabinoid medicines as with placebo, and dizziness 2.78 times.', cites: ['fernandes-2026-parkinson-review'] },
      { text: 'In a small trial in Tourette syndrome, 8 of 22 people had trouble with thinking while they took THC and CBD.', cites: ['mosley-2023-tourette'] },
    ],
    next: ['pain', 'headache', 'driving'],
  },
  {
    slug: 'anxiety',
    name: 'anxiety',
    answer: [
      {
        text: 'Pooled trials disagree. One review found no significant benefit of cannabinoids for anxiety. Another, of a few small trials, found that CBD helped.',
        cites: ['wilson-2026-mental-health', 'han-2024-cbd-anxiety'],
      },
      { text: 'THC itself can make people feel anxious or paranoid.', cites: ['spindle-2024-limonene-thc'] },
    ],
    people: [
      {
        id: 'wilson-2026-mental-health',
        text: 'Cannabinoids showed no significant benefit for anxiety or PTSD. The review covers 54 trials on all kinds of conditions, and 44% of them had a high risk of bias.',
      },
      {
        id: 'bonn-miller-2021-ptsd',
        text: 'No kind of cannabis beat placebo in veterans with PTSD. They smoked one or the other for three weeks, and every group improved.',
      },
      {
        id: 'gilman-2022-card-trial',
        text: 'Anxiety did not improve in people who got a medical cannabis card, compared with people who had to wait.',
      },
      {
        id: 'gobbi-2019-adolescent',
        text: 'Cannabis use in the teenage years was not significantly linked with anxiety in young adulthood. Its links with depression were clearer.',
      },
      {
        id: 'petrilli-2022-potency',
        text: 'Studies of stronger cannabis gave mixed results for anxiety. They show links, not causes.',
      },
      {
        id: 'spindle-2024-limonene-thc',
        text: 'Limonene with THC gave lower “anxious” and “paranoid” ratings than THC alone. Only 12 people got the dose that worked, and a standard anxiety scale showed no significant change.',
      },
      {
        id: 'donelli-2019-lavender-meta',
        text: 'Inhaling lavender oil went with lower anxiety scores, but most trials had a high risk of bias. The oil holds much more than linalool.',
      },
      {
        id: 'hoferl-2006-linalool-stress',
        beside: true,
        text: 'Inhaled linalool lowered a stress hormone. Its two mirror forms pulled heart rate in opposite directions, and nobody was asked how anxious they felt.',
      },
      {
        id: 'han-2024-cbd-anxiety',
        text: 'CBD reduced anxiety by a large amount on average, but the trials were few and small, and the range of uncertainty almost reached zero.',
      },
      {
        id: 'dold-2023-silexan-meta',
        text: 'Lavender oil by mouth helped 52% of patients, against 39% on placebo. It is not evidence for linalool alone or for cannabis.',
      },
      { id: 'guo-2020-aromatherapy-surgery-meta', text: 'Before surgery, people had lower anxiety scores with lavender, citrus or other plant oils. Placebo, usual care and nothing at all were pooled as one comparison, so attention may explain part of it.' },
      { id: 'franco-2016-lavender-unscented', text: 'Before breast surgery, an oil without any scent eased negative feelings too. Lavender raised positive feelings only slightly more.' },
      { id: 'czakert-2024-citrus-pine', text: 'Orange, pine and other plant oils in the air of dental practices did not clearly make 486 patients less anxious than weeks without oils did.' },
      { id: 'kasper-2014-silexan-paroxetine', text: 'Lavender oil capsules eased an anxiety disorder more than placebo, and an antidepressant did so less clearly. Many people on placebo improved too.' },
      { id: 'woelk-2010-silexan-lorazepam', text: 'After six weeks of lavender oil capsules or a sedative, anxiety had fallen about equally. Nobody got a placebo.' },
    ],
    lab: [
      { id: 'myrcene-1991-neurobehavioral', text: 'Myrcene by mouth changed no anxiety-related behaviour in rats and mice.' },
      { id: 'do-vale-2002-myrcene', text: 'Neither myrcene nor limonene calmed mice. Higher doses looked slightly anxiogenic.' },
      { id: 'harada-2018-linalool-odor', text: 'The smell of linalool calmed mice, but not mice that could not smell.' },
      { id: 'goel-2016-nerolidol', text: 'Nerolidol reduced anxiety-like behaviour in mice. How it works was not tested.' },
      { id: 'lan-2026-ocimene-anxiety', text: 'Mice that breathed ocimene behaved more anxiously, above all females.' },
    ],
    gaps: [
      { note: 'Whether cannabis flower helps with an anxiety disorder. The one trial of smoked cannabis we hold was in PTSD.' },
      { note: 'Whether linalool alone calms people. The trials gave lavender oil.' },
      { text: 'Whether the limonene in ordinary flower does anything. The authors of the trial say their dose is unlikely in it.', cites: ['spindle-2024-limonene-thc'] },
    ],
    safety: [
      {
        text: 'Across 54 trials of cannabinoids for mental health, side effects had 1.75 times the odds they had in the comparison groups, about one more person in every seven. Serious ones were not more common.',
        cites: ['wilson-2026-mental-health'],
      },
      {
        text: 'In 324 healthy people, one dose of THC caused temporary psychosis-like symptoms with a large average effect. Most of the studies gave it into a vein, which acts more strongly than inhaling.',
        cites: ['hindley-2020-thc-symptoms'],
      },
      {
        text: 'Stronger cannabis was linked to more psychosis and more cannabis use disorder. Links do not prove cause.',
        cites: ['petrilli-2022-potency'],
      },
    ],
    next: ['ptsd', 'depression', 'sleep'],
  },
  {
    slug: 'depression',
    name: 'depression',
    answer: [
      { text: 'A 2026 review looked for trials of cannabinoids in depression and found none.', cites: ['wilson-2026-mental-health'] },
      {
        text: 'Cannabis use in the teenage years goes with higher odds of depression later. That link does not prove a cause.',
        cites: ['gobbi-2019-adolescent'],
      },
    ],
    people: [
      { id: 'wilson-2026-mental-health', text: 'This review of 54 trials on mental health and addiction found none on depression.' },
      {
        id: 'gilman-2022-card-trial',
        text: 'Depression did not improve in people who got a medical cannabis card, compared with people who had to wait.',
      },
      { id: 'petrilli-2022-potency', text: 'Studies of stronger cannabis gave mixed results for depression.' },
      {
        id: 'gobbi-2019-adolescent',
        text: 'Teenagers who used cannabis had higher odds of depression (1.37) and suicidal thoughts (1.50) as young adults. Other causes cannot be ruled out.',
      },
      { id: 'kasper-2025-silexan-depression', text: 'No cannabis here: with an oral lavender oil, scores given by an examiner fell 2.17 points more than with placebo over 8 weeks, just above what its authors call meaningful. People’s own ratings showed no clear difference. The maker of the oil paid. It is not evidence for linalool alone.' },
      { id: 'kasper-2016-silexan-anxiety-depression', text: 'In people with a mix of anxiety and depression, depression scores fell by 9.2 points with lavender oil capsules and by 6.1 with placebo.' },
    ],
    lab: [
      { id: 'zhang-2024-nerolidol-depression', text: 'Stressed mice behaved less as if depressed after nerolidol.' },
    ],
    gaps: [
      { text: 'Whether any cannabis medicine treats depression. No trial was found.', cites: ['wilson-2026-mental-health'] },
      { text: 'Whether any single terpene changes mood in people with depression. Both trials we hold tested a whole lavender oil.', cites: ['kasper-2025-silexan-depression', 'kasper-2016-silexan-anxiety-depression'] },
    ],
    safety: [
      {
        text: 'The same teenage use went with higher odds of suicide attempts. That estimate is very uncertain, with a range from 1.53 to 7.84.',
        cites: ['gobbi-2019-adolescent'],
      },
      {
        text: 'In pooled trials on many conditions, people who got cannabis medicines had 3.07 times the odds of psychological side effects.',
        cites: ['solmi-2023-umbrella'],
      },
    ],
    next: ['anxiety', 'ptsd', 'teenagers'],
  },
  {
    slug: 'ptsd',
    name: 'post-traumatic stress',
    answer: [
      { text: 'In trials, cannabis and CBD have not clearly eased post-traumatic stress more than placebo.', cites: ['aviram-2026-ptsd-review', 'bonn-miller-2021-ptsd', 'bogenschutz-2026-cbd-alcohol-ptsd'] },
      { text: 'The one exception is nabilone, a man-made relative of THC, which eased nightmares in a trial of 10 soldiers.', cites: ['jetly-2015-nabilone-nightmares'] },
    ],
    people: [
      { id: 'aviram-2026-ptsd-review', text: 'Of 7 published trials, only one clearly beat placebo, and it had 10 people. Studies without a control group often report improvement, but most have a high risk of bias.' },
      { id: 'bonn-miller-2021-ptsd', text: 'Three kinds of smoked cannabis did no better than placebo in 80 veterans over three weeks. Every group improved.' },
      { id: 'bogenschutz-2026-cbd-alcohol-ptsd', text: 'In 30 people who also had an alcohol problem, 6 weeks of CBD did not ease symptoms more than placebo. The trial was small, and it is not clear if the dose was right.' },
      { id: 'jetly-2015-nabilone-nightmares', text: 'The nightmare score fell by 3.6 points with nabilone and by 1.0 with placebo. With 10 people, all men, it needs repeating.' },
      { id: 'wilson-2026-mental-health', text: 'A review of trials on many conditions found no significant benefit of cannabinoids for PTSD.' },
      { id: 'wilkinson-2015-ptsd-veterans', text: 'Among 2,276 veterans, those who started cannabis after treatment had worse symptoms than those who never used it or stopped. Worse symptoms may also lead people to cannabis.' },
      { id: 'metrik-2022-ptsd-veterans', text: 'Veterans who used cannabis more often had more intrusive memories 6 months later. In the next 6 months the link was not clear.' },
    ],
    lab: [],
    gaps: [
      { note: 'Whether nabilone still eases nightmares in a larger trial, and in women. We hold only one small trial of it.' },
      { note: 'Most studies here are of soldiers and veterans. What holds for people with other kinds of trauma is hardly known.' },
    ],
    safety: [
      { text: 'PTSD at the start went with cannabis use disorder a year later in veterans who were followed.', cites: ['metrik-2022-ptsd-veterans'] },
      { text: 'Of 31 people on CBD in two trials, 7 had side effects that limited the dose.', cites: ['bogenschutz-2026-cbd-alcohol-ptsd'] },
      { text: 'Veterans who started cannabis after treatment also showed the most violent behaviour. This is a link, not proof of a cause.', cites: ['wilkinson-2015-ptsd-veterans'] },
    ],
    next: ['anxiety', 'sleep', 'dependence'],
  },
  {
    slug: 'nausea',
    name: 'nausea',
    answer: [
      {
        text: 'Cannabinoid medicines helped people on chemotherapy avoid nausea and vomiting more often than placebo, in trials from 1975 to 1991.',
        cites: ['smith-2015-cochrane-cinv'],
      },
      {
        text: 'Cannabis use itself is also tied to a syndrome of severe, repeated vomiting.',
        cites: ['sorensen-2017-chs'],
      },
    ],
    people: [
      {
        id: 'shim-2019-bcp-hpylori',
        text: 'Nausea improved in people with a stomach infection who took beta-caryophyllene. It is not clear whether it improved more than with placebo.',
      },
      {
        id: 'sorensen-2017-chs',
        text: 'Some people who use cannabis get attacks of severe vomiting, called cannabinoid hyperemesis syndrome. In the reported cases, 96.8% recovered after stopping.',
      },
      {
        id: 'wang-2021-chronic-pain',
        text: 'In trials for chronic pain, vomiting was slightly more common with cannabis medicines than with placebo, by about 3 percentage points.',
      },
      {
        id: 'smith-2015-cochrane-cinv',
        text: 'People on chemotherapy were 2.9 times as likely to have no nausea or vomiting with cannabinoid medicines as with placebo. Against an older anti-sickness drug, 4 trials showed no clear difference. None compared them with modern drugs.',
      },
      {
        id: 'grimison-2024-cinv',
        text: 'Added to standard drugs, a THC and CBD capsule raised the share of patients without vomiting or rescue medicine from 8% to 24%. Most of the gain was in needing less rescue medicine.',
      },
    ],
    lab: [],
    gaps: [
      {
        text: 'How cannabinoid medicines compare with modern drugs such as ondansetron. None of the 23 older trials tested that.',
        cites: ['smith-2015-cochrane-cinv'],
      },
      { note: 'Whether smoked or vaporized flower eases nausea. Our library holds no trial of it, and there may be some we have not found.' },
      { note: 'Whether cannabis is safe for nausea in pregnancy. Our page on pregnancy shows what was found there.' },
    ],
    safety: [
      { text: 'With the capsule, more patients were sedated (18% against 7%) and dizzy (10% against 0%).', cites: ['grimison-2024-cinv'] },
      {
        text: 'In the older trials, people were 6.9 times as likely to quit because of side effects as with placebo. That figure is very uncertain, with a range from 1.96 to 24.',
        cites: ['smith-2015-cochrane-cinv'],
      },
    ],
    next: ['appetite', 'gut', 'pregnancy'],
  },
  {
    slug: 'gut',
    name: 'bowel disease',
    answer: [
      { text: 'Some people with Crohn’s disease felt better with cannabis than with placebo in small trials, but the inflammation in the bowel did not improve. Reviews call the effects uncertain.', cites: ['naftali-2021-crohns-oil', 'kafil-2018-cochrane-crohns'] },
      { text: 'CBD capsules did not calm ulcerative colitis more often than placebo.', cites: ['kafil-2018-cochrane-colitis'] },
    ],
    people: [
      { id: 'kafil-2018-cochrane-crohns', text: 'In Crohn’s disease, a Cochrane review found only 3 small trials with 93 people. Remission with cannabis cigarettes or CBD oil could not be told apart from chance.' },
      { id: 'naftali-2021-crohns-oil', text: 'An oil with CBD and THC lowered a symptom score in Crohn’s disease from 282 to 166, and placebo from 264 to 237. The bowel looked no better than with placebo.' },
      { id: 'kafil-2018-cochrane-colitis', text: 'In ulcerative colitis, 24% had hardly any symptoms after CBD capsules, and 26% after placebo. Smoked cannabis lowered a symptom score in a small trial where people could probably tell what they got.' },
      { id: 'glickman-2024-bowel-disease-outcomes', text: 'People with bowel disease who used cannabis were almost twice as likely to be admitted to hospital as similar patients. They may have been sicker to begin with.' },
      { id: 'mbachi-2019-crohns-hospital', text: 'In another set of hospital records, cannabis users with Crohn’s disease had fewer complications, such as a fistula or an abscess in 11.5% against 15.9%. Such records show links, not causes.' },
      { id: 'van-orten-luiten-2022-cbd-gum-ibs', text: 'In irritable bowel syndrome, chewing gum with CBD eased pain no more than placebo gum. Only 32 women took part, and they used little of it.' },
      { id: 'ricci-2022-geraniol-ibs', text: 'More people with irritable bowel syndrome responded to capsules of ginger with some of the terpene geraniol than to placebo. It was not cannabis, and nobody can say which part worked.' },
    ],
    lab: [],
    gaps: [
      { text: 'Whether cannabis keeps Crohn’s disease or ulcerative colitis quiet once it has calmed down. The reviews found no trial of that.', cites: ['kafil-2018-cochrane-crohns', 'kafil-2018-cochrane-colitis'] },
      { text: 'Why records disagree on whether users with bowel disease fare worse or better. Neither study can show cause.', cites: ['glickman-2024-bowel-disease-outcomes', 'mbachi-2019-crohns-hospital'] },
      { note: 'Whether feeling better hides a disease that goes on. The trials we hold lasted weeks.' },
    ],
    safety: [
      { text: 'Everyone on CBD capsules with a little THC had side effects in a trial in ulcerative colitis, against 77% on placebo.', cites: ['kafil-2018-cochrane-colitis'] },
      { text: 'People with bowel disease who used cannabis were about twice as likely to visit an emergency department as similar patients. That is a link, not proof of harm.', cites: ['glickman-2024-bowel-disease-outcomes'] },
      { text: 'Some people who use cannabis get attacks of severe vomiting. In the reported cases, 96.8% recovered after stopping.', cites: ['sorensen-2017-chs'] },
    ],
    next: ['inflammation', 'nausea', 'appetite'],
  },
  {
    slug: 'appetite',
    name: 'appetite and weight',
    answer: [
      { text: 'A THC medicine raised appetite more than placebo in people with AIDS, before modern HIV treatment. But in a larger trial in advanced cancer neither THC nor cannabis extract did.', cites: ['beal-1995-dronabinol-aids', 'strasser-2006-cancer-appetite'] },
      { text: 'CBD medicine goes the other way. Less appetite is one of its side effects.', cites: ['spanagel-2021-appetite-sleep-review'] },
    ],
    people: [
      { id: 'beal-1995-dronabinol-aids', text: 'In people with AIDS who were losing weight, appetite rose by 38% with a THC medicine and 8% with placebo. Weight did not clearly differ, and only 88 of 139 people could be assessed.' },
      { id: 'lutge-2013-cochrane-hiv', text: 'A Cochrane review on HIV found the evidence lacking. In its key trial, weight rose by 0.1 kg with a THC medicine and fell by 0.4 kg with placebo. That trial is from before modern HIV treatment, and all of them were short.' },
      { id: 'strasser-2006-cancer-appetite', text: 'In advanced cancer, appetite rose in 73% with cannabis extract, 58% with THC and 69% with placebo. The trial was stopped early because the groups differed too little.' },
      { id: 'spanagel-2021-appetite-sleep-review', text: 'In pooled trials, the odds of less appetite were 2.46 times as high with CBD medicine. THC medicines did not change appetite. Those trials did not set out to help people who eat too little.' },
      { id: 'alshaarawy-2019-body-weight', text: 'In about 33,000 US adults asked twice, people who used cannabis gained less weight over three years than those who never had. Other differences between them may explain it.' },
      { id: 'jadoon-2016-type-2-diabetes', text: 'In type 2 diabetes, CBD did no better than placebo. A rarer cannabinoid, THCV, lowered blood sugar in a pilot with 62 people, a side result that needs repeating.' },
      { id: 'alizadeh-2022-bcp-food-addiction', text: 'The terpene beta-caryophyllene did not change appetite or body shape in 52 women with obesity and food addiction. It was a capsule, not cannabis.' },
    ],
    lab: [],
    gaps: [
      { note: 'Whether smoked or vaporized cannabis helps people who are ill regain weight. Our library holds no trial of that.' },
      { text: 'Why people who used cannabis gained less weight in a US survey. It could not show the reason.', cites: ['alshaarawy-2019-body-weight'] },
      { note: 'What years of use do to diabetes. The only trial we hold lasted weeks.' },
    ],
    safety: [
      { text: 'In people with AIDS, the THC medicine made some feel high, dizzy or unclear in their thinking.', cites: ['beal-1995-dronabinol-aids'] },
      { text: 'Less appetite was among the most common side effects when people with a severe epilepsy took purified CBD.', cites: ['devinsky-2018-lennox-gastaut'] },
    ],
    next: ['nausea', 'cancer', 'gut'],
  },
  {
    slug: 'epilepsy',
    name: 'epilepsy',
    answer: [
      {
        text: 'Purified CBD, a prescription medicine, cut seizures more than placebo in Dravet syndrome, Lennox-Gastaut syndrome and tuberous sclerosis. Other medicines had not stopped these seizures.',
        cites: ['devinsky-2017-dravet', 'miller-2020-dravet', 'devinsky-2018-lennox-gastaut', 'thiele-2018-lennox-gastaut', 'thiele-2021-tuberous-sclerosis'],
      },
      {
        text: 'Seizures became fewer with placebo too, so only part of the drop is the work of the medicine.',
        cites: ['thiele-2021-tuberous-sclerosis', 'devinsky-2018-lennox-gastaut'],
      },
      { note: 'That says nothing about cannabis flower, or about the CBD sold in shops.' },
    ],
    people: [
      {
        id: 'devinsky-2017-dravet',
        text: 'With CBD, the median number of convulsive seizures fell from 12.4 to 5.9 a month. With placebo it went from 14.9 to 14.1.',
      },
      {
        id: 'devinsky-2018-lennox-gastaut',
        text: 'With CBD, drop seizures became 41.9% and 37.2% fewer, at two doses. With placebo it was 17.2%. Before the trial the median was 85 drop seizures in 28 days.',
      },
      {
        id: 'thiele-2018-lennox-gastaut',
        text: 'With CBD, drop seizures became 43.9% fewer, against 21.8% with placebo. 14% stopped CBD because of side effects, and 1% stopped placebo.',
      },
      {
        id: 'miller-2020-dravet',
        text: 'With CBD, convulsive seizures became 48.7% and 45.7% fewer, at two doses. With placebo it was 26.9%. The higher dose did no better, and liver values rose more often with it.',
      },
      {
        id: 'thiele-2021-tuberous-sclerosis',
        text: 'With CBD, seizures became 48.6% and 47.5% fewer, at two doses. With placebo it was 26.5%.',
      },
      {
        id: 'solmi-2023-umbrella',
        text: 'CBD works for certain epilepsies, a review of many pooled analyses concludes.',
      },
      {
        id: 'nachnani-2024-interactions',
        text: 'CBD was linked to interactions with valproate, a medicine for epilepsy. In one study, 9 of 26 young people who took both had too few blood platelets, against none of 57 who took CBD with other epilepsy medicines. We do not know how many of the people in this review took valproate.',
      },
      {
        id: 'vanlandingham-2020-cbd-clobazam',
        text: 'CBD raised the active substance the body makes from clobazam, an epilepsy medicine, to 2.6 times the amount, in 10 people. Clobazam itself hardly changed. Placebo changed neither, in 3 people.',
      },
      {
        id: 'geffrey-2015-clobazam-children',
        text: 'Clobazam rose by about 60% in these children once CBD was added, and its active breakdown product by about 500%. 10 of the 13 had side effects, which eased when they got less clobazam.',
      },
      {
        id: 'ben-menachem-2020-stiripentol-valproate',
        text: 'CBD raised stiripentol by 30% in people with epilepsy, and valproate hardly changed. The authors do not know whether the rise matters, and say that people who take both should be monitored.',
      },
      {
        id: 'morrison-2019-cbd-epilepsy-medicines',
        text: 'In healthy adults, CBD raised the active breakdown product of clobazam 3.4-fold and stiripentol 1.6-fold. Valproate did not change in a way that matters for patients.',
      },
      {
        id: 'florian-2025-cbd-liver',
        text: 'CBD raised liver enzymes in some healthy adults within four weeks, at a lower dose per kilo than the epilepsy trials used.',
      },
    ],
    lab: [
      { id: 'myrcene-1991-neurobehavioral', text: 'Myrcene did not protect mice against seizures.' },
      { id: 'nazarinia-2023-bisabolol-seizures', text: 'Rats that swallowed a large dose of bisabolol beforehand had milder seizures.' },
      { id: 'hojjat-2026-nerolidol-seizures', text: 'Nerolidol, given beforehand, made seizures come later in mice, but did not prevent them.' },
    ],
    gaps: [
      { note: 'Whether cannabis flower changes how often people have seizures. Our library holds no trial of it, which does not mean that none exists.' },
      { note: 'Whether CBD helps with other kinds of epilepsy. The trials we hold tested Dravet syndrome, Lennox-Gastaut syndrome and tuberous sclerosis.' },
      {
        text: 'What a trial without the maker would find. GW paid for three of these trials, and its staff were among the authors of the other two.',
        cites: ['devinsky-2017-dravet', 'devinsky-2018-lennox-gastaut', 'thiele-2018-lennox-gastaut', 'miller-2020-dravet', 'thiele-2021-tuberous-sclerosis'],
      },
      {
        text: 'What is really in the bottle. Of 84 CBD products bought online, only 26 held what the label said, give or take 10%.',
        cites: ['bonn-miller-2017-cbd-labels'],
      },
    ],
    safety: [
      {
        text: 'CBD raises the active substance that the body makes from clobazam, another epilepsy medicine. The authors of one study say that its levels must be monitored.',
        cites: ['geffrey-2015-clobazam-children', 'vanlandingham-2020-cbd-clobazam'],
      },
      {
        text: 'In one trial of Lennox-Gastaut syndrome, 14% stopped CBD because of side effects, and 1% stopped placebo.',
        cites: ['thiele-2018-lennox-gastaut'],
      },
      {
        text: 'CBD often made people sleepy. In tuberous sclerosis that was 13% and 26% at two doses, against 9% with placebo.',
        cites: ['thiele-2021-tuberous-sclerosis'],
      },
      {
        text: 'A review of pooled trials also found more pneumonia with CBD, at moderate certainty.',
        cites: ['solmi-2023-umbrella'],
      },
      {
        text: 'In tuberous sclerosis, 31% and 56% had diarrhoea at two doses of CBD, against 25% with placebo. Liver values rose in 18.9% on CBD and in nobody on placebo.',
        cites: ['thiele-2021-tuberous-sclerosis'],
      },
      {
        text: 'In one trial of Dravet syndrome, every child on CBD whose liver values rose also took valproate.',
        cites: ['miller-2020-dravet'],
      },
    ],
    next: ['autism', 'other-medicines', 'pain'],
  },
  {
    slug: 'autism',
    name: 'autism',
    answer: [
      { text: 'It is uncertain whether CBD or extracts rich in CBD help children with autism. Trials are small and disagree, and a review of them rates the certainty as low or very low.', cites: ['riera-2025-autism-review', 'aran-2021-autism', 'trauner-2026-autism-boys', 'keating-2026-autism'] },
      { text: 'Children often improved on placebo too, so stories of success without a comparison say little.', cites: ['trauner-2026-autism-boys'] },
    ],
    people: [
      { id: 'riera-2025-autism-review', text: 'The review found 11 trials, but only 4 had results, with 351 children and young people. One pointed to better overall symptoms with a whole plant extract. The rest was uncertain.' },
      { id: 'aran-2021-autism', text: 'The largest trial here, with 150 children and young people. A doctor saw improvement in 49% on the extract and 21% on placebo, but the list filled in by parents showed no difference.' },
      { id: 'keating-2026-autism', text: 'Doctors rated children on the extract as less severely affected than children on placebo, by 1.65 points on a 7-point scale. It lasted 8 weeks, and the companies behind the extract paid for it.' },
      { id: 'silva-junior-2024-autism', text: 'Parents reported better social contact and less anxiety with the extract than with placebo. The standard autism scales showed no difference.' },
      { id: 'trauner-2026-autism-boys', text: 'Purified CBD did not beat placebo on any of the main measures in boys with severe behaviour problems. Only 30 finished, so a modest effect could be missed.' },
      { id: 'parrella-2026-autism-cbd', text: 'CBD oil with terpenes did not clearly improve the main measure, social behaviour. Anxiety and the stress of parents did improve, but these were side measures in 29 children.' },
      { id: 'wilson-2026-mental-health', text: 'A review of trials on many conditions found low-certainty evidence of benefit for autism.' },
      { id: 'tadesse-2024-pregnancy-autism', text: 'Another question: children whose mothers used cannabis in pregnancy had autism slightly more often (1.30). It is a link from 4 studies, not proof of a cause.' },
    ],
    lab: [],
    gaps: [
      { note: 'What years of treatment do to a growing child. The trials we hold lasted weeks or a few months.' },
      { note: 'Whether CBD helps adults with autism. Our library holds no trial of it.' },
    ],
    safety: [
      { text: 'Sleepiness and less appetite were more common with an extract of CBD and a little THC than with placebo: 28% against 8%, and 25% against 15%. The gap in appetite could be chance.', cites: ['aran-2021-autism'] },
      { text: 'In boys with autism, diarrhoea and raised liver values were more common with CBD than with placebo.', cites: ['trauner-2026-autism-boys'] },
      { text: 'CBD can change the level of other medicines in the blood, which many of these children take.', cites: ['nachnani-2024-interactions', 'aran-2021-autism'] },
    ],
    next: ['epilepsy', 'anxiety', 'other-medicines'],
  },
  {
    slug: 'dementia',
    name: 'dementia',
    answer: [
      { text: 'THC medicines may calm agitation in Alzheimer’s disease a little, but trials are small and their results uncertain. They made more people sleepy.', cites: ['bosnjak-kuharic-2021-cochrane-dementia', 'herrmann-2019-nabilone-alzheimer', 'rosenberg-2026-dronabinol-alzheimer'] },
      { text: 'Does cannabis lead to dementia? People who went to hospital because of cannabis got the diagnosis more often. US veterans with a cannabis use disorder did not clearly get it more often, but were followed for only about 4 years. Neither study can show a cause.', cites: ['myran-2025-cannabis-hospital-dementia', 'ishrat-2026-dementia-risk'] },
    ],
    people: [
      { id: 'bosnjak-kuharic-2021-cochrane-dementia', text: 'A Cochrane review found 4 small trials with 126 people. Behaviour and thinking changed little or not at all, and the certainty is low.' },
      { id: 'rosenberg-2026-dronabinol-alzheimer', text: 'Agitation fell more with a THC medicine than with placebo on one of two main scales, in 75 people. It lasted 3 weeks.' },
      { id: 'herrmann-2019-nabilone-alzheimer', text: 'Nabilone, a THC-like medicine, lowered agitation by 4 points on its scale. 45% were sleepy, against 16% on placebo.' },
      { id: 'cury-2025-low-dose-alzheimer', text: 'After 26 weeks on a very low dose of THC and CBD, one test of memory was better than with placebo, and nothing else. The abstract does not say how many people took part.' },
      { id: 'myran-2025-cannabis-hospital-dementia', text: '5.0% of people who went to hospital because of cannabis had a diagnosis of dementia within 5 years, against 3.6% of other hospital patients. Early dementia may itself lead to cannabis use.' },
      { id: 'ishrat-2026-dementia-risk', text: 'In large health data from the UK, people who had used cannabis did not lose memory faster. That may not hold for heavy users.' },
      { id: 'ding-2026-memory-complaints-women', text: 'Older women who had smoked cannabis, mostly when young, more often said that their memory and thinking had got worse. Nobody tested it.' },
    ],
    lab: [
      { id: 'laws-2024-terpenes-nerve-cells', text: 'Two pinenes protected nerve-like cells from a protein seen in Alzheimer’s disease. None of twelve terpenes protected them from another stress.' },
      { id: 'arslan-2021-farnesene-alzheimer', text: 'Farnesene kept nerve-like cells alive that had been given the same protein.' },
    ],
    gaps: [
      { note: 'Whether CBD alone helps people with dementia. Our library holds no trial of it.' },
      { text: 'How a THC medicine works over months. The newest trial of agitation lasted 3 weeks.', cites: ['rosenberg-2026-dronabinol-alzheimer'] },
      { note: 'Whether any terpene matters for dementia in people. We hold no study of it.' },
    ],
    safety: [
      { text: 'Sleepiness was more common with THC medicines. With nabilone it was 45%, against 16% on placebo.', cites: ['herrmann-2019-nabilone-alzheimer', 'rosenberg-2026-dronabinol-alzheimer'] },
      { text: 'On one test of thinking, people did worse with nabilone than with placebo.', cites: ['herrmann-2019-nabilone-alzheimer'] },
    ],
    next: ['memory', 'sleep', 'other-medicines'],
  },
  {
    slug: 'memory',
    name: 'memory',
    answer: [
      { text: 'THC impaired memory in a trial of healthy adults, and alpha-pinene did not prevent it.', cites: ['pinene-thc-2025-memory'] },
      {
        text: 'Whether years of use leave a lasting mark is disputed.',
        cites: ['meier-2012-iq', 'jackson-2016-twins-iq'],
      },
    ],
    people: [
      {
        id: 'pinene-thc-2025-memory',
        text: 'Inhaled alpha-pinene did not reduce the memory impairment caused by THC.',
      },
      {
        id: 'suraev-2026-thc-cbd-sleep',
        text: 'The day after one dose of THC with CBD, tests of alertness and thinking did not change.',
      },
      {
        id: 'jackson-2016-twins-iq',
        text: 'Teenage twins who used cannabis lost ground on tests of knowledge, but no more than their twin who did not. Family background may explain the difference.',
      },
      {
        id: 'meier-2012-iq',
        text: 'People followed from birth to age 38 did worse on mental tests if they kept using cannabis, above all if they started as teenagers. Critics point to social background.',
      },
      {
        id: 'wang-2021-chronic-pain',
        text: 'In trials for chronic pain, short-term problems with thinking were slightly more common than with placebo.',
      },
      { id: 'cooper-2017-nabiximols-adhd', beside: true, text: 'In 30 adults with ADHD, a THC and CBD spray did no better than placebo on a test of attention and movement. It was a small pilot.' },
    ],
    lab: [
      {
        id: 'moore-2026-pinene-limonene-attention',
        text: 'THC impaired attention in rats. Alpha-pinene made it worse at a high dose and eased some of it at lower ones.',
      },
      { id: 'lee-2017-pinene-memory-mice', text: 'Alpha-pinene helped mice with drug-induced memory loss find their way through a maze.' },
    ],
    gaps: [
      { note: 'Whether any terpene protects memory over weeks or months.' },
    ],
    safety: [
      {
        text: 'In the long study, stopping did not fully restore the scores of people who had started as teenagers.',
        cites: ['meier-2012-iq'],
      },
      { text: 'The twin study does not show that heavy teenage use is safe.', cites: ['jackson-2016-twins-iq'] },
    ],
    next: ['dementia', 'teenagers', 'driving'],
  },
  {
    slug: 'alcohol',
    name: 'alcohol',
    harmsFirst: true,
    answer: [
      { text: 'Cannabis and alcohol together made people drive worse than either one alone.', cites: ['simmons-2022-cannabis-alcohol-driving', 'zamarripa-2026-edibles-alcohol'] },
      { text: 'Whether cannabis makes people drink less is open. In a laboratory, heavy drinkers drank less right after smoking it. But people who often used it while in treatment for alcohol had more physical problems from alcohol a year later.', cites: ['metrik-2026-cannabis-drinking', 'subbaraman-2018-alcohol-treatment'] },
    ],
    people: [
      { id: 'zamarripa-2026-edibles-alcohol', text: 'After a brownie with 25 mg of THC and a little alcohol, people drove worse in a simulator than with alcohol alone at 0.08%, the legal limit in most US states. It was worst 3.5 hours after the brownie. Only 25 people finished.' },
      { id: 'simmons-2022-cannabis-alcohol-driving', text: 'The largest review here pooled 57 experiments. People weaved more with both than with either one alone. For some measures there were few data.' },
      { id: 'hartman-2015-cannabis-alcohol-weaving', text: 'The effects of cannabis and alcohol on weaving added up, in 18 people in a simulator.' },
      { id: 'dubois-2015-alcohol-cannabis-crash', text: 'Among US drivers in fatal crashes, those with both alcohol and THC were more likely to have made an error than those with only one. THC in the blood does not show when it was used.' },
      { id: 'hartman-2015-thc-blood-alcohol', text: 'After the same strong cannabis vapour, the peak of THC in the blood was 67.5 μg/L with alcohol and 42.2 without. With an edible, a later trial did not see this.' },
      { id: 'metrik-2026-cannabis-drinking', text: '138 people who drink heavily at times drank 19% to 27% less in a laboratory right after smoking cannabis. The main measure of their craving did not change, and these were single sessions.' },
      { id: 'subbaraman-2018-alcohol-treatment', text: 'People in treatment for alcohol who used cannabis 12 times a month or more had 1.44 times as many physical problems from alcohol a year later, but not more problems overall. They were only 51 people, and may have differed from the start.' },
      { id: 'dunn-2019-cutting-down-both', text: 'People who cut down on cannabis in treatment did not start to drink more. Only 27 of them had a problem with alcohol as well.' },
      { id: 'bogenschutz-2026-cbd-alcohol-ptsd', text: 'CBD did not lower drinking or craving more than placebo in two small trials in people with alcohol use disorder.' },
    ],
    lab: [],
    gaps: [
      { note: 'What using both often does to the body over the years. Our library holds no study of it.' },
      { note: 'Whether any terpene matters when cannabis and alcohol meet. No study we hold looked at that.' },
      { text: 'How long people drive worse when they drink first and eat cannabis later. The trial of edibles tested only the other order.', cites: ['zamarripa-2026-edibles-alcohol'] },
    ],
    safety: [
      { text: 'The legal limit for alcohol may be too high for someone who has also used cannabis, the trial of edibles suggests. With both, driving was worse although alcohol in the breath was only 0.05%.', cites: ['zamarripa-2026-edibles-alcohol'] },
      { text: 'Driving was worst 3.5 hours after the edible, and back to normal only by 7.5 hours.', cites: ['zamarripa-2026-edibles-alcohol'] },
    ],
    next: ['driving', 'dependence', 'other-medicines'],
  },
  {
    slug: 'driving',
    name: 'driving',
    harmsFirst: true,
    answer: [
      { text: 'THC makes people drive worse for hours.', cites: ['marcotte-2022-driving', 'arkell-2020-driving', 'mccartney-2021-impairment'] },
      {
        text: 'How long? In people who do not use cannabis regularly, a model predicts that most driving skills recover within about 5 hours of inhaling 20 mg of THC, and almost all within 7. That is an average, not a safe limit. Swallowed THC may last longer.',
        cites: ['mccartney-2021-impairment'],
      },
      {
        text: 'Using cannabis went with about a third higher odds of a crash, in a 2016 analysis that was corrected in 2018.',
        cites: ['rogeberg-2016-crash-risk'],
      },
    ],
    people: [
      {
        id: 'suraev-2026-thc-cbd-sleep',
        text: 'The day after a single dose of THC with CBD, simulated driving did not change.',
      },
      {
        id: 'marcotte-2022-driving',
        text: 'Smoking cannabis worsened simulated driving, whatever its THC content. It had mostly worn off by 4.5 hours.',
      },
      {
        id: 'arkell-2020-driving',
        text: 'In a real car, people weaved more 40 to 100 minutes after vaporizing THC. Adding CBD did not protect them.',
      },
      {
        id: 'asbridge-2012-collision',
        text: 'Driving soon after use went with about twice the odds of a serious crash. Other authors later found errors in this analysis. They pooled more studies and put the odds about a third higher.',
      },
      {
        id: 'rogeberg-2016-crash-risk',
        text: 'The odds of a crash were 1.36 times as high after using cannabis, later corrected to 1.32. Other differences between drivers may explain part of it.',
      },
      {
        id: 'mccartney-2021-impairment',
        text: 'A model predicts that most driving skills recover within about 5 hours of inhaling 20 mg of THC, and almost all within 7, in people who do not use cannabis regularly. That is an average, not a safe limit. The authors advise waiting at least 5 hours.',
      },
      {
        id: 'solmi-2023-umbrella',
        text: 'This review of many pooled analyses links cannabis with car crashes (1.27 times the odds). It rates the evidence as weak in its main grading and as convincing in an extra analysis with a looser rule on the number of cases. It says that the evidence supports avoiding cannabis before driving.',
      },
      {
        id: 'johnson-2023-myrcene-driving',
        text: 'After a capsule of myrcene alone, people made more errors when dividing their attention in a simulator. They also kept less well to the speed limit, a borderline result. It was a pilot in ten men.',
      },
      { id: 'moller-2021-silexan-driving', text: 'An oral lavender oil did not make healthy people weave more than placebo in a simulator. A sedative did worse. Nobody got cannabis, so it does not show what linalool does together with THC.' },
      { id: 'di-ciano-2024-older-drivers', text: 'People of 68.7 years on average weaved more in a simulator 30 minutes after smoking cannabis. After 180 minutes that was no longer seen. Everyone knew that they had smoked.' },
      { id: 'zamarripa-2026-edibles-alcohol', text: 'A brownie with 25 mg of THC made simulated driving worse, most of all after 3.5 hours. With a little alcohol on top it was worse still.' },
      { id: 'simmons-2022-cannabis-alcohol-driving', text: 'In 57 experiments, cannabis made people weave more, and cannabis with alcohol more than either one alone.' },
    ],
    lab: [],
    gaps: [
      { text: 'How long edibles affect driving in people who use cannabis often. In the one trial we hold, with people who used it about once a week, driving was back to normal by 7.5 hours.', cites: ['zamarripa-2026-edibles-alcohol'] },
      { text: 'How THC in the blood relates to driving. It did not predict who drove worse.', cites: ['marcotte-2022-driving'] },
      { note: 'Whether the amounts of myrcene in cannabis flower affect driving.' },
    ],
    safety: [
      {
        text: 'Feeling ready is not a test. At 90 minutes, while still impaired, 69% of the people who had smoked THC said they would drive.',
        cites: ['marcotte-2022-driving'],
      },
      {
        text: 'No significant effect was seen on the road after 4 to 5 hours, but the study cannot prove that driving was safe then.',
        cites: ['arkell-2020-driving'],
      },
    ],
    next: ['alcohol', 'memory', 'sleep'],
  },
  {
    slug: 'heart',
    name: 'the heart',
    harmsFirst: true,
    answer: [
      {
        text: 'A review from 2025 links cannabis use with more sudden heart trouble, such as heart attacks, more strokes, and about twice the risk of dying from heart disease. One from 2023 found no clear link, but could not rule one out.',
        cites: ['storck-2025-cardiovascular', 'theerasuwipakorn-2023-heart'],
      },
      {
        text: 'Two studies that followed thousands of people for years found no clear link with heart attacks or strokes either.',
        cites: ['reis-2017-cardia-heart', 'keyhani-2025-veterans-heart'],
      },
      { note: 'None of these studies can prove that cannabis is the cause, and none shows that it is safe for the heart.' },
    ],
    people: [
      {
        id: 'storck-2025-cardiovascular',
        text: 'The risk was higher for acute coronary syndrome, which includes heart attacks (1.29 times), for stroke (1.20 times) and for death from cardiovascular disease (2.10 times). Two studies that counted acute coronary syndrome and stroke together found no significant link. Most studies looked at one point in time, so they cannot show a cause.',
      },
      {
        id: 'theerasuwipakorn-2023-heart',
        text: 'No clear link with heart attack (1.29) or stroke (1.35). But the ranges run from 0.80 to 2.08 and from 0.74 to 2.47, so a higher risk is not ruled out.',
      },
      {
        id: 'reis-2017-cardia-heart',
        text: 'Followed for more than 25 years from the age of 18 to 30, people who used cannabis did not get more heart disease or strokes by middle age.',
      },
      {
        id: 'keyhani-2025-veterans-heart',
        text: 'Veterans with heart disease who smoked cannabis did not clearly have more heart attacks, strokes or deaths over 3.3 years. Only 2% were women.',
      },
      {
        id: 'teraoka-2024-heart-rhythm',
        text: 'Over about 6 years, people who had ever used cannabis did not get atrial fibrillation, an irregular heartbeat, more often. The study knew how often they had used it in their lives, but not how.',
      },
      {
        id: 'mittleman-2001-heart-attack-trigger',
        text: 'The risk of a heart attack was 4.8 times as high in the hour after smoking cannabis. Only 9 people had smoked within that hour, and the authors call it a rare trigger.',
      },
      {
        id: 'jeffers-2024-heart-survey',
        text: 'Daily users had higher odds of a past heart attack (1.25) and stroke (1.42), and so did those who never smoked tobacco. People were asked once, so nobody knows which came first.',
      },
      {
        id: 'lin-2022-heart-rhythm',
        text: 'People whose hospital records noted cannabis use were more likely to develop an irregular heartbeat (1.35). Such records may pick out people who are less healthy.',
      },
      {
        id: 'dujic-2024-cbd-blood-pressure',
        text: 'In people with high blood pressure, CBD lowered the upper value by about 5 mmHg after two and a half weeks. Whether that prevents heart attacks was not tested.',
      },
      {
        id: 'jadoon-2017-cbd-blood-pressure',
        text: 'One dose of CBD lowered blood pressure in healthy men, and made the heart beat faster.',
      },
    ],
    lab: [],
    gaps: [
      {
        text: 'Whether smoking, vaping and eating cannabis differ for the heart. A study of 150,554 people could not tell them apart.',
        cites: ['teraoka-2024-heart-rhythm'],
      },
      { note: 'How much of the link comes from tobacco, other drugs and poor health.' },
      { text: 'Whether CBD protects the heart. The longest trial we hold ran for five weeks and measured blood pressure, not heart attacks.', cites: ['dujic-2024-cbd-blood-pressure'] },
    ],
    safety: [
      {
        text: 'In the hour after smoking cannabis, the risk of a heart attack was 4.8 times as high, a figure that rests on 9 people. It fell quickly after that.',
        cites: ['mittleman-2001-heart-attack-trigger'],
      },
      {
        text: 'One dose of CBD raised the heart rate and lowered blood pressure. The authors say that people who take it should have this in mind.',
        cites: ['jadoon-2017-cbd-blood-pressure'],
      },
      {
        text: 'Cannabis and CBD can interact with warfarin, a blood thinner. Five of seven people in published cases needed a new dose.',
        cites: ['nachnani-2024-interactions'],
      },
    ],
    next: ['lungs', 'surgery', 'pregnancy'],
  },
  {
    slug: 'lungs',
    name: 'the lungs',
    harmsFirst: true,
    answer: [
      { text: 'People who smoke cannabis have more cough and phlegm. Whether it lastingly narrows the airways is not settled: studies disagree, above all about heavy use.', cites: ['ghasemiesfe-2018-cannabis-lungs', 'pletcher-2012-lung-function', 'hancox-2022-lung-function', 'rustagi-2026-asthma-copd'] },
      { text: 'In the outbreak of vaping injury in 2019, nearly every patient tested had an oil called vitamin E acetate in the lungs, and most had vaped THC.', cites: ['blount-2020-evali-vitamin-e'] },
    ],
    people: [
      { id: 'ghasemiesfe-2018-cannabis-lungs', text: 'People who smoked cannabis had more cough, phlegm and wheezing. The authors call the evidence low-strength, and for lasting lung disease there was too little.' },
      { id: 'rustagi-2026-asthma-copd', text: 'Adults who inhaled cannabis daily had higher odds of asthma (1.44) and COPD (1.27). Among those who never smoked tobacco, only the link with asthma was clear. A survey cannot show which came first.' },
      { id: 'hancox-2022-lung-function', text: 'People who had used more cannabis by age 45 had overfilled lungs and passed less gas into the blood. The abstract does not say how large the differences were.' },
      { id: 'pletcher-2012-lung-function', text: 'Over 20 years, light use did not go with worse lung function. Few people smoked a lot, so the figures for heavy use are less sure.' },
      { id: 'stefani-2020-collapsed-lung', text: 'Of 112 people operated on for a collapsed lung, 39 smoked cannabis. They had more damaged lungs than the others. The study cannot tell how much cannabis raises the risk of a collapsed lung.' },
      { id: 'blount-2020-evali-vitamin-e', text: 'Vitamin E acetate was in the lungs of 48 of 51 patients with vaping injury and in none of 99 healthy people. That points to the oil, but does not prove that it was the cause.' },
      { id: 'abrams-2007-vapour-smoke', text: 'Vapour from dried cannabis left less carbon monoxide in the breath than smoke, with about the same THC in the blood. The trial had 18 people and did not test the lungs themselves.' },
      { id: 'zhang-2015-cannabis-lung-cancer', text: 'Once tobacco was allowed for, habitual cannabis smokers had no clearly higher odds of lung cancer (0.96). Few people had smoked a lot, so harm from heavy use cannot be ruled out.' },
      { id: 'ghasemiesfe-2019-cannabis-cancer', text: 'This review found mixed results for lung cancer. Few people in its studies smoked cannabis without tobacco.' },
      { id: 'karimi-2026-cannabis-lung-cancer', text: 'This review pooled two studies that followed people and reports about twice the risk of lung cancer (2.06), but one of them had itself found no link. Four that looked back found no clear link (1.16).' },
      { id: 'worth-2009-cineole-copd', text: 'No cannabis here: with eucalyptol, a terpene, on top of normal treatment, 28.2% of people with COPD had flare-ups in winter, against 45.5% with placebo.' },
      { id: 'juergens-2003-cineole-asthma', text: 'No cannabis here either: people with severe asthma could cut their steroid tablets by 36% with eucalyptol, against 7% with placebo. It was a trial of 32 people.' },
    ],
    lab: [],
    gaps: [
      { note: 'Whether people who switch from smoke to vapour keep healthier lungs over the years. Our library holds no study that followed them.' },
      { text: 'What cannabis without tobacco does over decades. In most studies people smoked both, which makes the two hard to separate.', cites: ['ghasemiesfe-2019-cannabis-cancer', 'stefani-2020-collapsed-lung'] },
    ],
    safety: [
      { text: 'Of 50 patients with vaping injury, 47 had traces of THC or said that they had vaped it. The study does not tell where the products came from.', cites: ['blount-2020-evali-vitamin-e'] },
      { text: 'Heated terpenes break down too. In a simulated dab, adding about 10% terpenes to THC gave about four times the methacrolein and ten times the benzene. The modelled risk was still far lower than for smoking.', cites: ['meehan-atrash-2019-aerosol'] },
    ],
    next: ['cancer', 'heart', 'children-at-home'],
  },
  {
    slug: 'fertility',
    name: 'fertility and sex',
    answer: [
      { text: 'Studies disagree. Some find fewer sperm in men who use cannabis, one finds more. Most are snapshots that cannot show a cause.', cites: ['gundersen-2015-sperm-young-men', 'nassan-2019-sperm-fertility-clinic', 'payne-2019-male-fertility'] },
      { text: 'Getting pregnant was not clearly harder for couples in general, but it was for women who had lost a pregnancy before. Weekly use by the man went with more miscarriages.', cites: ['wise-2018-trying-to-conceive', 'mumford-2021-trying-after-loss', 'harlow-2021-fathers-miscarriage'] },
    ],
    people: [
      { id: 'wise-2018-trying-to-conceive', text: 'The chance of pregnancy was about the same with and without cannabis in 4,194 women who were trying for a baby. People reported their use themselves.' },
      { id: 'mumford-2021-trying-after-loss', text: 'Women who had lost a pregnancy before got pregnant less often if they used cannabis (0.59). That rests on 62 women who used it.' },
      { id: 'harlow-2021-fathers-miscarriage', text: 'If the man had used cannabis every week before, a miscarriage was 2.0 times as likely, even if the woman did not use it. It cannot show a cause.' },
      { id: 'nassan-2019-fertility-treatment', text: 'In fertility treatment, women who smoked cannabis lost more pregnancies, but that rests on 9 women. Couples in which the man smoked it did better, which may be chance.' },
      { id: 'duval-2025-thc-eggs', text: 'Women in fertility treatment with THC around their eggs had a smaller share of embryos with the normal number of chromosomes, 60% against 67%.' },
      { id: 'gundersen-2015-sperm-young-men', text: 'Young Danish men who smoked cannabis more than once a week had 28% fewer sperm. It was one sample per man.' },
      { id: 'nassan-2019-sperm-fertility-clinic', text: 'At a US fertility clinic, men who had ever smoked cannabis had more sperm, not fewer. Most had stopped smoking it.' },
      { id: 'belladelli-2022-infertile-men', text: 'Infertile men who had used cannabis had less testosterone and more sperm with an unusual shape. Their number of sperm did not differ.' },
      { id: 'thistle-2017-testosterone', text: 'Testosterone was the same in US men who had ever used cannabis and those who never had.' },
      { id: 'pizzol-2019-erectile-dysfunction', text: 'Men who smoked cannabis had trouble with erections more often: on average across five studies 69.1% against 34.7%. The studies differ so much that this is uncertain.' },
    ],
    lab: [
      { id: 'payne-2019-male-fertility', text: 'This review of studies in men and animals says that most point to fewer and weaker sperm. Results for testosterone do not agree.' },
    ],
    gaps: [
      { note: 'Whether sperm recover after stopping, and how fast. Our library holds no study that followed men for it.' },
      { note: 'What cannabis does to desire and pleasure. We hold no study of that in people.' },
      { note: 'Whether any terpene plays a part. None of these studies measured terpenes.' },
    ],
    safety: [
      { text: 'When the man used cannabis at least once a week before, 2.0 times as many pregnancies were lost (range 1.2 to 3.1).', cites: ['harlow-2021-fathers-miscarriage'] },
      { text: 'In the laboratory, a high dose of THC gave more human eggs a spindle with an unusual shape. Errors when they divided were not clearly more common.', cites: ['duval-2025-thc-eggs'] },
    ],
    next: ['pregnancy', 'dependence', 'depression'],
  },
  {
    slug: 'pregnancy',
    name: 'pregnancy',
    harmsFirst: true,
    answer: [
      {
        text: 'The evidence supports avoiding cannabis in pregnancy. That is the conclusion of a large review of pooled studies.',
        cites: ['solmi-2023-umbrella'],
      },
      {
        text: 'Use in pregnancy goes with higher odds of preterm birth, low birth weight and small babies. A review from 2025 allowed for tobacco and still found this, with moderate certainty.',
        cites: ['lo-2025-pregnancy'],
      },
      { note: 'The studies of pregnancy compared people, they did not test anything on them. So they show a link, not a proven cause.' },
      {
        text: 'THC passes into breast milk, and was found there up to about 6 days after use. What it does to a breastfed baby, the studies we hold do not say.',
        cites: ['bertrand-2018-breast-milk', 'baker-2018-breast-milk'],
      },
    ],
    people: [
      {
        id: 'lo-2025-pregnancy',
        text: 'The odds were higher for preterm birth (1.52) and low birth weight (1.75), each from 20 studies, and for small babies (1.57), from 12. Tobacco was allowed for.',
      },
      {
        id: 'solmi-2023-umbrella',
        text: 'The evidence supports avoiding cannabis in pregnancy, this review concludes. It rates the links with small babies (1.61) and low birth weight (1.43) as convincing. Neither figure allows for other factors. In an extra analysis of only the figures that did, the link with low birth weight was no longer significant.',
      },
      {
        id: 'bertrand-2018-breast-milk',
        text: 'THC was in 63% of the milk samples these women gave, up to about 6 days after they last used cannabis. Nobody measured how much a baby took in.',
      },
      {
        id: 'baker-2018-breast-milk',
        text: 'After one smoke, a little THC passed into the milk. The authors estimate that a fully breastfed baby takes in 2.5% of the mother’s dose on average. They advise mothers to be cautious.',
      },
      {
        id: 'nidey-2026-breastfed-development',
        text: 'This does not show that cannabis in breast milk is harmless. All of these babies had been exposed before birth, and the abstract does not say whether their mothers went on using cannabis. Among them, developmental delay was not clearly more or less common in those who were breastfed. The authors see it as support for guidance that using cannabis is no reason against breastfeeding.',
      },
      { id: 'tadesse-2024-pregnancy-autism', text: 'Children whose mothers used cannabis in pregnancy had a slightly higher risk of autism (1.30). It is a link from 4 studies, and family traits or tobacco may explain part of it.' },
    ],
    lab: [],
    gaps: [
      { note: 'What CBD alone does in pregnancy.' },
      { text: 'What THC in breast milk does to a baby’s brain in the long run.', cites: ['baker-2018-breast-milk'] },
      { note: 'Whether any terpene matters. Our library holds no study of terpenes in pregnancy.' },
    ],
    safety: [
      {
        text: 'The odds of death around the time of birth were higher (1.29, from 6 studies), with low certainty.',
        cites: ['lo-2025-pregnancy'],
      },
      {
        text: 'THC passes into breast milk. The authors who measured it after one smoke advise mothers to be cautious.',
        cites: ['baker-2018-breast-milk'],
      },
    ],
    next: ['fertility', 'nausea', 'dependence'],
  },
  {
    slug: 'psychosis',
    name: 'psychosis',
    harmsFirst: true,
    answer: [
      {
        text: 'Daily use goes with about 3 times the odds of a first psychosis, and daily use of strong cannabis with nearly 5 times.',
        cites: ['di-forti-2019-psychosis'],
      },
      { note: 'That is a strong link, not proof of a cause.' },
    ],
    people: [
      {
        id: 'wilson-2026-mental-health',
        text: 'As a treatment, cannabinoids showed no significant benefit for psychotic disorders.',
      },
      {
        id: 'di-forti-2019-psychosis',
        text: 'Daily use went with about 3 times the odds of a first psychosis, and daily use of strong cannabis with nearly 5 times. People with a first psychosis were compared with others. The figures allow for tobacco and other drugs, but not for family history.',
      },
      { id: 'petrilli-2022-potency', text: 'Stronger cannabis was linked to more psychosis. Links do not prove cause.' },
      {
        id: 'hindley-2020-thc-symptoms',
        text: 'One dose of THC caused temporary psychosis-like symptoms in healthy people. Most of the studies gave it into a vein, which acts more strongly than inhaling. CBD caused none, and did not consistently soften the effects of THC.',
      },
      {
        id: 'solmi-2023-umbrella',
        text: 'This review of many pooled analyses links cannabis with psychosis in adolescents (1.71 times the odds). It rates the evidence as highly suggestive, and as convincing when only studies that follow people over time are counted. It says that the evidence supports avoiding cannabis for people prone to mental illness.',
      },
    ],
    lab: [],
    gaps: [
      { note: 'Whether any terpene changes the risk. Our library holds no study of it.' },
      {
        text: 'How much of the link is inherited. The largest comparison we hold did not allow for family history.',
        cites: ['di-forti-2019-psychosis'],
      },
    ],
    safety: [
      {
        text: 'One dose of THC caused psychosis-like symptoms in healthy people, with a large average effect. Most of the studies gave it into a vein. The symptoms were short-lived and are not a diagnosis of psychosis.',
        cites: ['hindley-2020-thc-symptoms'],
      },
    ],
    next: ['teenagers', 'anxiety', 'dependence'],
  },
  {
    slug: 'dependence',
    name: 'dependence',
    harmsFirst: true,
    answer: [
      {
        text: 'About 22% of people who use cannabis meet the criteria for a cannabis use disorder. The estimate is uncertain.',
        cites: ['leung-2020-cud'],
      },
      { text: 'In a trial, easier access to medical cannabis led to more of it within 12 weeks.', cites: ['gilman-2022-card-trial'] },
    ],
    people: [
      {
        id: 'wilson-2026-mental-health',
        text: 'Cannabinoids as a treatment gave different answers: low-certainty evidence that CBD together with THC helps with cannabis use disorder, no clear benefit for opioid use disorder, and more craving in people with cocaine use disorder.',
      },
      {
        id: 'gilman-2022-card-trial',
        text: 'People who got a medical cannabis card right away developed more cannabis use disorder than people who waited, 17.1% against 8.6%. It was mostly mild.',
      },
      { id: 'petrilli-2022-potency', text: 'Stronger cannabis was linked to more cannabis use disorder.' },
      {
        id: 'leung-2020-cud',
        text: 'About 13% of people who use cannabis meet the criteria for dependence. Among young people who use it weekly or daily, the risk is about 33%.',
      },
      { id: 'bahji-2020-withdrawal', text: 'On average across studies, withdrawal symptoms were found in 47% of people who used cannabis regularly: 17% among users outside of clinics and 87% among people in hospital treatment. The studies differ very widely.' },
      { id: 'spiga-2025-cochrane-medicines-dependence', text: 'No medicine tested so far has clearly helped people quit. Those with THC did no better than placebo (1.04 times as likely), and CBD rests on one trial with 68 people.' },
      { id: 'lintzeris-2019-nabiximols-dependence', text: 'With a mouth spray of THC and CBD, people reported using cannabis on 35.0 days in 12 weeks, against 53.1 days with placebo. The spray holds THC itself, and about half stopped treatment early.' },
      { id: 'gates-2016-cochrane-talking-treatment', text: 'People who got a talking treatment used cannabis on 5.67 fewer days than people who got little or nothing. Only about a quarter were not using at the last check.' },
    ],
    lab: [],
    gaps: [
      { note: 'Whether any terpene makes cannabis more or less habit-forming.' },
      { note: 'How dependence develops over years of medical use. The trial we hold ran for weeks.' },
    ],
    safety: [
      { text: 'The risk of dependence among young people who use cannabis weekly or daily could lie anywhere from 22% to 44%.', cites: ['leung-2020-cud'] },
    ],
    next: ['alcohol', 'teenagers', 'psychosis'],
  },
  {
    slug: 'teenagers',
    name: 'teenagers',
    harmsFirst: true,
    answer: [
      {
        text: 'Cannabis use in the teenage years goes with more depression and suicidal thoughts in young adulthood.',
        cites: ['gobbi-2019-adolescent'],
      },
      {
        text: 'Studies disagree on whether it lowers mental test scores, or whether family background explains the difference.',
        cites: ['meier-2012-iq', 'jackson-2016-twins-iq'],
      },
    ],
    people: [
      {
        id: 'jackson-2016-twins-iq',
        text: 'Twins who used cannabis lost ground on tests of knowledge, but no more than their twin who did not use it.',
      },
      {
        id: 'gobbi-2019-adolescent',
        text: 'The odds were higher for depression as young adults (1.37), suicidal thoughts (1.50) and suicide attempts (3.46). Other causes cannot be ruled out.',
      },
      {
        id: 'meier-2012-iq',
        text: 'The decline in test scores was concentrated in people who started as teenagers. Critics say that social background explains it.',
      },
      {
        id: 'leung-2020-cud',
        text: 'Among young people who use cannabis weekly or daily, the risk of dependence is about 33%.',
      },
      { id: 'solmi-2023-umbrella', text: 'This review of many pooled analyses says that the evidence supports avoiding cannabis in adolescence.' },
    ],
    lab: [],
    gaps: [
      { note: 'What terpenes do in young people. Our library holds no study of it.' },
      {
        text: 'What today’s stronger cannabis does. Older studies may understate its effect.',
        cites: ['solmi-2023-umbrella'],
      },
    ],
    safety: [
      { text: 'The twin study may have missed a small effect, and it does not show that heavy teenage use is safe.', cites: ['jackson-2016-twins-iq'] },
    ],
    next: ['children-at-home', 'depression', 'psychosis'],
  },
  {
    slug: 'children-at-home',
    name: 'small children at home',
    harmsFirst: true,
    urgent: 'If a child has swallowed cannabis, call your local emergency number or poison centre right away.',
    answer: [
      { text: 'Small children who find cannabis edibles at home swallow them by accident, and some end up in hospital. Reported cases in the US rose from 207 in 2017 to 3,054 in 2021.', cites: ['tweet-2023-edibles-children'] },
      { text: 'Where edibles went on sale in Canada, the share of child poisonings in hospital that were due to cannabis more than doubled. Where they were not sold, it did not clearly rise further.', cites: ['myran-2023-edibles-children'] },
    ],
    people: [
      { id: 'myran-2023-edibles-children', text: 'The share of hospital stays for poisoning that were due to cannabis rose to 2.16 times the earlier share once edibles were sold, and to 1.18 times, which could be chance, where they were not. The pandemic began at about the same time.' },
      { id: 'tweet-2023-edibles-children', text: 'Of 7,043 reported cases in children under 6, 97.7% happened in a home and 22.7% led to hospital admission. Calls to poison centers miss cases that nobody reports.' },
      { id: 'richards-2017-children-ingestion', text: 'Unusual sleepiness was the most common sign, then unsteady movement. In published case reports 18% needed intensive care, but such reports tend to describe the worst cases.' },
      { id: 'cohen-2023-severe-children', text: 'Edibles went with higher odds of a severe course (5.5). All children of 10 and younger in this study had eaten edibles. It covers teenagers as well, and probably more severe cases than usual.' },
      { id: 'schmidt-2025-california-children', text: 'Reports in California were already rising before legalization and rose faster afterwards, most of all in children under 5. Many edibles looked like popular sweets. The study did not test whether plainer packaging helps.' },
    ],
    lab: [],
    gaps: [
      { note: 'Whether plain or child-proof packaging prevents poisoning. Our library holds no study that tested it.' },
      { note: 'Whether a poisoning leaves any lasting mark. None of the studies here followed the children for long.' },
    ],
    safety: [
      { text: 'In children described one by one, 71% were unusually sleepy, 14% moved unsteadily and 6% needed a breathing tube.', cites: ['richards-2017-children-ingestion'] },
      { text: 'Nearly all cases happened at home: 97.7% in US reports, and 94.0% in reports from California.', cites: ['tweet-2023-edibles-children', 'schmidt-2025-california-children'] },
    ],
    next: ['teenagers', 'pregnancy', 'lungs'],
  },
  {
    slug: 'glaucoma',
    name: 'glaucoma',
    answer: [
      { text: 'THC can lower the pressure in the eye, but only for a few hours. In nine people with severe glaucoma the fall did not last, and all of them stopped.', cites: ['tomida-2006-eye-pressure', 'flach-2002-thc-glaucoma-program'] },
      { text: 'CBD did not lower the pressure. A higher dose raised it for a while.', cites: ['tomida-2006-eye-pressure'] },
    ],
    people: [
      { id: 'dhivagaran-2026-eye-pressure-review', text: 'The newest review found only 5 studies. THC lowered the pressure, but not clearly more than in the comparison groups.' },
      { id: 'tomida-2006-eye-pressure', text: 'Two hours after THC under the tongue the pressure was 23.5, against 27.3 after placebo. After four hours that was gone. Only 6 people took part.' },
      { id: 'flach-2002-thc-glaucoma-program', text: 'The pressure fell in all nine people at first, and four reached the goal. It did not last. Nobody was compared with them.' },
      { id: 'lindner-2026-dronabinol-eye-blood-flow', text: 'A single 10 mg dose of a THC medicine raised blood flow at the optic nerve, but did not change the pressure. 5 mg did nothing. Nobody knows yet whether more blood flow protects sight.' },
    ],
    lab: [
      { id: 'miller-2018-thc-cbd-eye-pressure-mice', text: 'In mice, THC on the eye lowered the pressure. CBD kept it from doing so, and CBD alone raised the pressure.' },
    ],
    gaps: [
      { note: 'Whether cannabis protects sight. No study in our library measured that.' },
      { note: 'What daily use over years does to the pressure in the eye.' },
      { note: 'Whether any terpene changes the pressure in the eye. We hold no study of it.' },
    ],
    safety: [
      { text: 'After 40 mg of CBD under the tongue, the pressure in the eye rose from 23.2 to 25.9 four hours later.', cites: ['tomida-2006-eye-pressure'] },
      { text: 'Side effects and a fading effect were the main problems when people with severe glaucoma used THC or cannabis.', cites: ['flach-2002-thc-glaucoma-program'] },
    ],
    next: ['heart', 'other-medicines', 'pain'],
  },
  {
    slug: 'inflammation',
    name: 'inflammation',
    answer: [
      { text: 'In Crohn’s disease, an oil with CBD and THC eased symptoms, but not the inflammation itself. It was a small trial.', cites: ['naftali-2021-crohns-oil'] },
      {
        text: 'Several terpenes calm inflammation in animals and cells.',
        cites: ['fernandes-2007-humulene', 'gertsch-2008-bcp-cb2', 'mcdougall-2022-myrcene-arthritis'],
      },
      {
        text: 'In people, eucalyptol meant fewer flare-ups of COPD and fewer steroid tablets in severe asthma. Neither counts inflammation itself, and nobody got cannabis.',
        cites: ['worth-2009-cineole-copd', 'juergens-2003-cineole-asthma'],
      },
    ],
    people: [
      {
        id: 'ricci-2022-geraniol-ibs',
        text: 'Inflammatory markers in the blood did not differ between capsules of ginger with some geraniol and placebo.',
      },
      {
        id: 'shim-2019-bcp-hpylori',
        text: 'One marker of inflammation improved in people taking beta-caryophyllene. It is not clear whether it improved more than with placebo.',
      },
      {
        id: 'worth-2009-cineole-copd',
        beside: true,
        text: 'Eucalyptol on top of normal treatment meant fewer flare-ups of COPD, in 28.2% of people against 45.5%. The abstract says that lung function improved as part of a combined measure. On its own it did not differ significantly.',
      },
      {
        id: 'juergens-2003-cineole-asthma',
        beside: true,
        text: 'People with severe asthma could cut their steroid tablets by 36% with eucalyptol, against 7% with placebo. It was a small trial.',
      },
      { id: 'naftali-2021-crohns-oil', text: 'An oil with CBD and THC eased the symptoms of Crohn’s disease, but the bowel looked no better than with placebo, and signs of inflammation did not change.' },
      { id: 'kehrl-2004-cineole-sinusitis', beside: true, text: 'People with an acute sinus infection had fewer symptoms after a week on eucalyptol than on placebo. Both groups improved.' },
      { id: 'fischer-2013-cineole-bronchitis', beside: true, text: 'People with acute bronchitis coughed somewhat less after 4 days on eucalyptol. After 10 days there was no clear difference.' },
      { id: 'worth-2012-cineole-asthma', beside: true, text: 'Eucalyptol on top of normal treatment did better than placebo over 6 months in asthma. The abstract does not say by how much.' },
      { id: 'hu-2025-cineole-chronic-sinusitis', beside: true, text: 'Capsules of eucalyptol, limonene and pinene helped sinus symptoms more than placebo at 4 weeks, but not clearly at 8 weeks, the main test.' },
    ],
    lab: [
      { id: 'fernandes-2007-humulene', text: 'Humulene and beta-caryophyllene reduced swelling in mice and rats.' },
      { id: 'klauke-2014-bcp-pain', text: 'Beta-caryophyllene by mouth eased inflammatory pain in mice, through the CB2 receptor.' },
      {
        id: 'surendran-2021-myrcene-review',
        text: 'A review of myrcene found anti-inflammatory effects in animals and cells, but human evidence is lacking.',
      },
      { id: 'mcdougall-2022-myrcene-arthritis', alone: true, text: 'Myrcene reduced inflammation in the knees of rats, but repeated doses changed neither the joint damage nor the signals of inflammation (cytokines).' },
      { id: 'gertsch-2008-bcp-cb2', text: 'Beta-caryophyllene worked through the CB2 receptor. Later studies found only a weak link to it.' },
      { id: 'schepetkin-2022-farnesene-neutrophils', text: 'Farnesene made human immune cells react less in the lab.' },
      {
        id: 'eddin-2022-bisabolol-review',
        text: 'A review reports anti-inflammatory effects of bisabolol in cells and animals. The few trials in people used mixtures.',
      },
      { id: 'dalavaye-2024-humulene-review', text: 'A review of 340 articles up to July 2023 found no clinical study of humulene.' },
      { id: 'macedo-2016-terpinolene-diclofenac', text: 'Terpinolene with a painkiller lowered swelling in the paws of rats.' },
      { id: 'laraib-2025-ocimene-arthritis', text: 'Swallowed ocimene lowered swelling in rats with arthritis, at very large doses.' },
      { id: 'wang-2024-nerolidol-asthma', text: 'Nerolidol lowered inflammation in the lungs of mice with asthma.' },
      { id: 'rogerio-2009-humulene-airways', text: 'Humulene calmed allergic airways in mice. Beta-caryophyllene at the same dose did not.' },
      { id: 'yeo-2021-humulene-stomach', text: 'Humulene protected the stomachs of rats from acid and alcohol.' },
      { id: 'nam-2014-pinene-hay-fever', text: 'Alpha-pinene eased signs of hay fever in mice.' },
      { id: 'greiss-2024-terpenes-lung-cells', text: 'Two mixes of cannabis terpenes did not calm inflammation in immune cells from mouse lungs.' },
    ],
    gaps: [
      { text: 'Whether cannabis or CBD calms inflammation in people. The trial we hold in Crohn’s disease lasted eight weeks and saw no change in it.', cites: ['naftali-2021-crohns-oil'] },
      { note: 'Whether the amounts of terpenes in cannabis are enough to do anything to inflammation.' },
    ],
    safety: [
      {
        text: 'Oxidized limonene and linalool are themselves a cause of skin allergy: 5.0% and 5.9% of dermatology patients reacted to them.',
        cites: ['audrain-2014-oxidized-terpenes-allergy'],
      },
      { text: 'The asthma trial is no reason to change asthma medicine without a doctor.', cites: ['juergens-2003-cineole-asthma'] },
    ],
    next: ['gut', 'pain', 'lungs'],
  },
  {
    slug: 'cancer',
    name: 'cancer',
    answer: [
      { note: 'No study in our library shows that cannabis or a terpene treats cancer in people.' },
      {
        text: 'A 2024 guideline for cancer doctors advises against it as a treatment for the cancer itself, outside a clinical trial.',
        cites: ['braun-2024-asco-guideline'],
      },
      {
        text: 'Whether smoking cannabis causes cancer is open too. Pooled studies that looked back found no clear link with lung cancer. A review from 2026 reports twice the risk, but one study it counts had itself found no link. For testicular cancer, a link with long use rests on three studies.',
        cites: ['zhang-2015-cannabis-lung-cancer', 'karimi-2026-cannabis-lung-cancer', 'sidney-1997-cannabis-cancer', 'ghasemiesfe-2019-cannabis-cancer'],
      },
    ],
    people: [
      {
        id: 'twelves-2021-nabiximols-glioblastoma',
        text: 'With chemotherapy and a THC and CBD spray, 83% of people with a returning brain tumour were alive after a year, against 44% with placebo. Two on placebo died within the first 40 days, and the trial was far too small to settle it. After two years the difference was no longer clear. 9 of 12 vomited with the spray, and 1 of 9 with placebo.',
      },
      {
        id: 'braun-2024-asco-guideline',
        text: 'A guideline advises against cannabis or cannabinoids as a treatment for the cancer itself, outside a clinical trial. They may ease chemotherapy nausea that standard drugs do not stop. For most questions the certainty was low or very low.',
      },
      {
        id: 'hadid-2024-immunotherapy',
        text: 'In the records of one centre, people on immunotherapy who used cannabis or a THC medicine lived for a median of 6.7 months, against 17.3 for the rest. Only 28 of the 105 used it, and people who felt worse may have been more likely to.',
      },
      {
        id: 'coschi-2025-immunotherapy',
        text: 'In four immunotherapy trials, the 65 patients who took cannabinoids did not differ clearly in survival, in how their tumours responded or in immune side effects. So few users cannot rule out a difference.',
      },
      {
        id: 'engels-2007-cancer-drugs',
        text: 'Cannabis tea did not clearly change how much irinotecan or docetaxel, two cancer drugs, the body was exposed to. It says nothing about inhaled cannabis or CBD.',
      },
      {
        id: 'parihar-2022-tamoxifen',
        text: 'One woman took CBD along with tamoxifen, a breast cancer medicine. After she stopped the CBD, the active form of tamoxifen in her blood rose by 18.75%. One case cannot show how often this happens.',
      },
      {
        id: 'zhang-2015-cannabis-lung-cancer',
        text: 'People who smoked cannabis habitually did not clearly get lung cancer more often, once tobacco was allowed for. Few had smoked a lot, so harm from heavy use cannot be excluded.',
      },
      {
        id: 'ghasemiesfe-2019-cannabis-cancer',
        text: 'In three pooled studies that looked back, more than 10 years of use went with higher odds of testicular cancer (1.36). The authors call the evidence low-strength. Having ever used it was not clearly linked with cancers of the head, neck or mouth.',
      },
      {
        id: 'karimi-2026-cannabis-lung-cancer',
        text: 'This review pooled two studies that followed people and reports about twice the risk of lung cancer. One of the two, from 1997, had itself found no link. Four that looked back found no clear link.',
      },
      {
        id: 'sidney-1997-cannabis-cancer',
        text: 'Followed for 8.6 years on average, people who had used cannabis did not get cancer more often, and lung cancer was not linked with it. They were 15 to 49 at the start, and cancer can take longer.',
      },
      {
        id: 'miller-2013-limonene-breast',
        text: 'Limonene taken before breast surgery built up in breast tissue. There was no placebo group, and nobody measured whether anyone did better.',
      },
      { id: 'vigushin-1998-limonene-cancer-phase1', text: 'Very large swallowed doses of limonene caused nausea, vomiting and diarrhoea in people with advanced cancer. One person had a partial response, and none of 10 more treated afterwards did.' },
    ],
    lab: [
      {
        id: 'yang-2016-guaiol-lung-cells',
        text: 'Guaiol blocked half the growth of lung cancer cells in a dish at 122 to 212 micromolar. Normal lung cells took 297, so the margin is narrow. It slowed implanted tumours in mice. This is not evidence that it treats cancer.',
      },
      {
        id: 'ntp-2026-alpha-pinene-tr606',
        text: 'Breathing alpha-pinene for 2 years gave female rats more tumours of the mammary gland and uterus, and male rats more of the bladder. Mice of both sexes had more of the liver, lung and a gland of the eye.',
      },
      {
        id: 'ntp-2010-myrcene-tr557',
        text: 'High doses of myrcene for 2 years caused kidney tumours in male rats and liver tumours in male mice.',
      },
      {
        id: 'ntp-1990-limonene-tr347',
        text: 'Limonene caused kidney tumours in male rats, but no cancer in female rats or in mice. The cause is linked to a protein specific to male rats.',
      },
      { id: 'yang-2023-guaiol-lung-tumours', text: 'Guaiol injections slowed tumours in a few mice and drew in immune cells.' },
      { id: 'zhao-2018-pinene-prostate', text: 'Alpha-pinene slowed human prostate tumours planted in mice. Breathed in for two years, it caused cancer in other tests.' },
    ],
    gaps: [
      {
        text: 'Whether cannabinoids help people with a brain tumour live longer. We found no results yet from a larger trial.',
        cites: ['twelves-2021-nabiximols-glioblastoma'],
      },
      {
        text: 'What decades of heavy smoking do. Few people in the studies had smoked that much.',
        cites: ['zhang-2015-cannabis-lung-cancer'],
      },
      {
        text: 'Whether cannabis weakens immunotherapy. One study points that way and another does not.',
        cites: ['hadid-2024-immunotherapy', 'coschi-2025-immunotherapy'],
      },
      { note: 'How cannabis mixes with most cancer drugs. Our library holds studies of only a few.' },
      { note: 'Whether the tumours seen in rats and mice say anything about using cannabis.' },
    ],
    safety: [
      {
        text: 'In one centre’s records, people on immunotherapy who used cannabis or a THC medicine died sooner. In four pooled trials, survival did not differ clearly. Neither study can show a cause.',
        cites: ['hadid-2024-immunotherapy', 'coschi-2025-immunotherapy'],
      },
      {
        text: 'CBD may lower the level of the active form of tamoxifen. That rests on one woman, and its authors say that such patients need to be monitored.',
        cites: ['parihar-2022-tamoxifen'],
      },
      {
        text: 'During chemotherapy, a THC and CBD capsule left more patients sedated (18% against 7%) and dizzy (10% against 0%) than placebo.',
        cites: ['grimison-2024-cinv'],
      },
      {
        text: 'Of the women who took 2 g of limonene a day before breast surgery, 28% had diarrhoea and three stopped because of side effects.',
        cites: ['miller-2013-limonene-breast'],
      },
    ],
    next: ['nausea', 'pain', 'other-medicines'],
  },
  {
    slug: 'surgery',
    name: 'operations and anaesthesia',
    harmsFirst: true,
    answer: [
      { text: 'People who use cannabis needed somewhat more anaesthetic. The authors of one large study support asking about cannabis before an operation.', cites: ['baker-2025-propofol-review', 'ratajczak-2026-anaesthetic-dose', 'potnuru-2023-surgery-complications'] },
      { text: 'Complications after an operation were slightly more common in some hospital records and not in others. Heart attacks were rare, but more common in people with cannabis use disorder.', cites: ['potnuru-2023-surgery-complications', 'goel-2020-surgery-heart-attack', 'zhang-2021-surgery-outcomes'] },
    ],
    people: [
      { id: 'baker-2025-propofol-review', text: 'People who use cannabis needed 47.33 mg more of the anaesthetic propofol on average. The 8 studies measured it in different ways.' },
      { id: 'ratajczak-2026-anaesthetic-dose', text: 'In a very large set of records the difference in anaesthetic was small. It was largest in people who used cannabis every day.' },
      { id: 'potnuru-2023-surgery-complications', text: '7.73% of people with cannabis use disorder died or had a serious complication, against 6.57% of similar people without it.' },
      { id: 'goel-2020-surgery-heart-attack', text: 'Complications taken together were as common with and without cannabis use disorder, but heart attacks were more common: 0.7% against 0.3%.' },
      { id: 'zhang-2021-surgery-outcomes', text: 'In one hospital, serious events were not clearly more common. They were so rare that the study could have missed a difference.' },
      { id: 'turan-2024-joint-replacement', text: 'After a new knee, blood clots in the leg and second operations were more common. Pain did not differ. These are studies of records.' },
      { id: 'king-2026-pain-after-surgery', text: 'Of 42 studies, 14 found more pain after an operation, 10 no difference and 2 less pain. They differ too much to be pooled.' },
      { id: 'yee-2026-cancer-surgery', text: 'After cancer surgery, people who used cannabis every week had more pain and got more opioids, but not more serious complications. Only 64 people took part.' },
      { id: 'beaulieu-2006-nabilone-after-surgery', text: 'Given on purpose after an operation, a THC-like medicine did not help: people on the higher dose had more pain. It was a small pilot.' },
    ],
    lab: [],
    gaps: [
      { note: 'How long before an operation someone would have to stop, and whether that helps. Our library holds no trial of it.' },
      { note: 'Whether CBD alone changes how anaesthetics work. We hold no study of it.' },
    ],
    safety: [
      { text: 'The odds of a heart attack after a planned operation were 1.88 times as high with cannabis use disorder (range 1.31 to 2.69).', cites: ['goel-2020-surgery-heart-attack'] },
      { text: 'After a new knee, the odds of a blood clot in the leg were 1.46 times as high in people who use cannabis.', cites: ['turan-2024-joint-replacement'] },
    ],
    next: ['pain', 'heart', 'other-medicines'],
  },
  {
    slug: 'other-medicines',
    name: 'other medicines',
    harmsFirst: true,
    answer: [
      {
        text: 'THC, CBD and cannabis can interact with medicines where the dose is critical, most often warfarin, valproate, tacrolimus and sirolimus.',
        cites: ['nachnani-2024-interactions'],
      },
      {
        text: 'Antidepressants: CBD raised the level of citalopram in the blood, and probably that of escitalopram. For THC our library holds only a computer model, which predicts higher levels too.',
        cites: ['salcedo-2026-cbd-citalopram', 'anderson-2021-cbd-citalopram', 'vaughn-2021-antidepressants-thc'],
      },
      {
        text: 'Epilepsy: CBD strongly raised the active substance that the body makes from the medicine clobazam.',
        cites: ['vanlandingham-2020-cbd-clobazam', 'morrison-2019-cbd-epilepsy-medicines', 'geffrey-2015-clobazam-children'],
      },
      {
        text: 'Most of what is known comes from case reports, so a medicine missing from the list is not proven safe.',
        cites: ['nachnani-2024-interactions'],
      },
    ],
    people: [
      {
        id: 'nachnani-2024-interactions',
        text: 'In the seven cases with warfarin, five people needed a new dose and two had side effects.',
      },
      {
        id: 'salcedo-2026-cbd-citalopram',
        text: 'While taking CBD, healthy adults were exposed to 43% more of the antidepressant citalopram. It was a single dose, so nobody knows from this whether side effects increase. Morphine hardly changed in another 20 people.',
      },
      {
        id: 'anderson-2021-cbd-citalopram',
        text: 'Six people on citalopram or escitalopram had more of the antidepressant in their blood once CBD was added. In the lab, CBD hardly changed how sertraline, fluoxetine and mirtazapine are broken down.',
      },
      {
        id: 'vaughn-2021-antidepressants-thc',
        text: 'A computer model predicts that THC or CBD raises the levels of sertraline and escitalopram in teenagers, because it was told that the body clears them more slowly. For sertraline that disagrees with a lab test. In 421 reports from people who took such an antidepressant with CBD, THC or both, cough, diarrhoea, dizziness and tiredness were named more often. Such reports cannot show a cause.',
      },
      {
        id: 'vanlandingham-2020-cbd-clobazam',
        text: 'CBD raised the active substance the body makes from clobazam, an epilepsy medicine, to 2.6 times the amount, in 10 people. Clobazam itself hardly changed. Placebo changed neither, in 3 people.',
      },
      {
        id: 'geffrey-2015-clobazam-children',
        text: 'Clobazam rose by about 60% in these children once CBD was added, and its active breakdown product by about 500%. 10 of the 13 had side effects, which eased when they got less clobazam.',
      },
      {
        id: 'ben-menachem-2020-stiripentol-valproate',
        text: 'CBD raised stiripentol by 30% in people with epilepsy, and valproate hardly changed. The authors do not know whether the rise matters, and say that people who take both should be monitored.',
      },
      {
        id: 'morrison-2019-cbd-epilepsy-medicines',
        text: 'In healthy adults, CBD raised the active breakdown product of clobazam 3.4-fold and stiripentol 1.6-fold. Valproate did not change in a way that matters for patients, though case reports name it.',
      },
      {
        id: 'miller-2020-dravet',
        text: 'Liver values rose in 16 children who took CBD, and all of them also took valproate. In all, 91 children took both.',
      },
      {
        id: 'parihar-2022-tamoxifen',
        text: 'After one woman stopped taking CBD, the active form of tamoxifen, a breast cancer medicine, rose by 18.75% in her blood. One case cannot show how often this happens.',
      },
      {
        id: 'engels-2007-cancer-drugs',
        text: 'Cannabis tea did not clearly change how much irinotecan or docetaxel, two cancer drugs, the body was exposed to. Each was tested in 12 people.',
      },
      {
        id: 'cogan-2026-entourage-clinical',
        text: 'CBD taken by mouth tended to raise the level of THC in the blood, and sometimes made its effects worse.',
      },
    ],
    lab: [],
    gaps: [
      { text: 'How most common medicines mix with cannabis. What we hold is largely case reports.', cites: ['nachnani-2024-interactions'] },
      {
        note: 'Cannabis together with blood pressure pills, diabetes medicines, the contraceptive pill, painkillers such as ibuprofen and paracetamol, sleeping pills, cholesterol medicines, medicines for psychosis, ADHD medicines, lithium, thyroid medicines, antibiotics, allergy pills or HIV medicines. Our library holds no study of any of these. That does not mean that they are safe together.',
        drawn: true,
      },
      { note: 'What THC does to people who take an antidepressant. Our library holds no study that measured it.' },
      { note: 'Whether terpenes interact with medicines.' },
    ],
    safety: [
      {
        text: 'Of 13 children who took CBD with clobazam, 10 had side effects. The authors say that the levels of clobazam must be monitored.',
        cites: ['geffrey-2015-clobazam-children'],
      },
      {
        text: 'The authors of the study in six people ask doctors to watch for side effects when CBD is added to citalopram or escitalopram.',
        cites: ['anderson-2021-cbd-citalopram'],
      },
      {
        text: 'CBD can raise liver enzymes: above three times the normal limit in 8 of 151 healthy adults who took it, and in none of 50 on placebo.',
        cites: ['florian-2025-cbd-liver'],
      },
      { text: 'The absence of a medicine from the list does not make the combination safe.', cites: ['nachnani-2024-interactions'] },
    ],
    next: ['surgery', 'alcohol', 'epilepsy'],
  },
]

export const topicPage = (slug: string): TopicPage | undefined => TOPIC_PAGES.find((page) => page.slug === slug)
export const topicHref = (slug: string): string => `/research/about/${slug}`
export const isCited = (line: Line): line is Cited => 'text' in line

/** What our library cannot answer about a topic, as on its page. Notes about the library have no papers. */
export const cannotAnswer = (slug: string): { text: string; paperIds: string[] }[] =>
  (topicPage(slug)?.gaps ?? []).map((line) => (isCited(line) ? { text: line.text, paperIds: line.cites } : { text: line.note, paperIds: [] }))
