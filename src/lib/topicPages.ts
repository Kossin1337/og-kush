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
  /** Animals who are the patients themselves, as on the page about pets. Then `people` is empty. */
  patients?: string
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
  'liu-2024-parkinson-cbd-thc': { count: 61, of: 'people' },
  'kubota-2026-parkinson-pain-oil': { count: 101, of: 'people' },
  'peball-2020-nabilone-parkinson': { count: 47, of: 'people' },
  'longardner-2025-essential-tremor': { count: 7, of: 'people' },
  'santos-de-alencar-2021-cbd-tremor': { count: 19, of: 'people' },
  'lopez-sendon-moreno-2016-huntington': { count: 26, of: 'people' },
  'silkiss-2023-cbd-eyelid-spasm': { count: 12, of: 'people' },
  'froude-2024-adhd-use-disorder': { count: 14, of: 'studies' },
  'molina-2018-adhd-young-adults': { count: 805, of: 'people' },
  'scott-2018-thinking-young-people': { count: 69, of: 'studies' },
  'lovell-2020-long-term-thinking': { count: 30, of: 'studies' },
  'cawkwell-2021-adhd-youth': { count: 11, of: 'studies' },
  'ittiphakorn-2023-adhd-registry': { count: 68, of: 'people' },
  'noori-2021-opioid-dose-review': { count: 18, of: 'studies' },
  'slawek-2026-opioid-prescriptions': { count: 204, of: 'people' },
  'campbell-2018-four-years-opioids': { count: 1514, of: 'people' },
  'hurd-2019-cbd-heroin-craving': { count: 42, of: 'people' },
  'london-2025-cbd-with-buprenorphine': { count: 30, of: 'people' },
  'costa-2024-cannabis-opioid-treatment': { count: 8367, of: 'people' },
  'fink-2026-cannabis-laws-opioids': { count: 43, of: 'studies' },
  'sermsaksasithorn-2025-skin-review': { count: 17, of: 'studies' },
  'gao-2022-cbd-aspartame-eczema': { count: 57, of: 'people' },
  'roongpisuthipong-2026-cbd-oil-psoriasis': { count: 28, of: 'people' },
  'anumas-2024-cream-dialysis-itch': { count: 60, of: 'people' },
  'schrader-2021-epidermolysis-bullosa-survey': { count: 71, of: 'people' },
  'maida-2021-leg-ulcers': { count: 14, of: 'people' },
  'sack-2020-cannabis-farm-workers': { count: 31, of: 'people' },
  'spindle-2018-vapour-smoke': { count: 17, of: 'people' },
  'herrmann-2015-secondhand-smoke': { count: 12, of: 'people' },
  'ellington-2020-evali-sources': { count: 2602, of: 'people' },
  'benedict-2020-fungal-infections': { count: 21612775, of: 'people' },
  'mcgraw-2023-metals-blood': { count: 7254, of: 'people' },
  'braymiller-2020-vaping-symptoms': { count: 2553, of: 'people' },
  'mousavi-2023-type-2-diabetes': { count: 7, of: 'studies' },
  'danielsson-2016-type-2-diabetes': { count: 17833, of: 'people' },
  'alayash-2021-genes-weight': { count: 322154, of: 'people' },
  'kinney-2020-ketoacidosis': { count: 932, of: 'people' },
  'porr-2020-diabetes-review': { count: 6, of: 'studies' },
  'smith-2025-thcv-weight': { count: 44, of: 'people' },
  'anelli-2026-cbd-endometriosis': { count: 102, of: 'people' },
  'ahmed-2026-endometriosis-registry': { count: 101, of: 'people' },
  'mejia-gomez-2021-menopause-review': { count: 3, of: 'studies' },
  'lee-2018-plant-oils-period-pain': { count: 19, of: 'studies' },
  'haramshahi-2024-lavender-menopause': { count: 72, of: 'people' },
  'marchi-2026-cbd-psychosis-meta': { count: 288, of: 'people' },
  'di-francesco-2026-cbd-schizophrenia-meta': { count: 204, of: 'people' },
  'chesney-2025-cbd-before-cannabis': { count: 30, of: 'people' },
  'schoeler-2016-continued-use-psychosis': { count: 16565, of: 'people' },
  'chesney-2025-withdrawal-psychosis': { count: 112, of: 'people' },
  'ruberto-2021-haloperidol-vomiting': { count: 30, of: 'people' },
  'dean-2020-capsaicin-vomiting': { count: 30, of: 'people' },
  'glodosky-2026-vomiting-how-common': { count: 10255, of: 'people' },
  'schubert-2023-terpene-patch-tests': { count: 5511, of: 'people' },
  'audrain-2014-oxidized-terpenes-allergy': { count: 4731, of: 'people' },
  'hagvall-2018-oxidized-geraniol': { count: 1476, of: 'people' },
  'jacob-2011-bisabolol-allergy-children': { count: 7, of: 'people' },
  'velayudhan-2024-side-effects-older': { count: 58, of: 'studies' },
  'velayudhan-2021-safety-over-50': { count: 46, of: 'studies' },
  'ahmed-2014-thc-tablet-older': { count: 12, of: 'people' },
  'nielsen-2025-older-poor-appetite': { count: 17, of: 'people' },
  'myran-2026-falls-after-cannabis-visit': { count: 3197822, of: 'people' },
  'babu-2026-falls-blood-tests': { count: 274, of: 'people' },
  'han-2026-older-use-disorder': { count: 21189, of: 'people' },
  'berete-2025-older-medicine-interactions': { count: 12599, of: 'people' },
  'sznitman-2025-thinking-over-60': { count: 67713, of: 'people' },
  'delaporte-2026-delirium-after-surgery': { count: 5171, of: 'people' },
  'di-ciano-2026-thinking-after-smoking': { count: 31, of: 'people' },
  'lo-2023-cbd-liver-review': { count: 28, of: 'studies' },
  'watkins-2021-cbd-healthy-liver': { count: 16, of: 'people' },
  'kaufmann-2023-cbd-users-liver': { count: 839, of: 'people' },
  'scarborough-2026-advanced-cancer-liver': { count: 287, of: 'people' },
  'taylor-2019-cbd-damaged-liver': { count: 30, of: 'people' },
  'farooqui-2019-liver-scarring-review': { count: 9, of: 'studies' },
  'zhou-2026-metabolic-disease-uk': { count: 91002, of: 'people' },
  'hezode-2008-hepatitis-c-fatty-liver': { count: 315, of: 'people' },
  'brunet-2013-hiv-hepatitis-c-progression': { count: 690, of: 'people' },
  'alvina-2026-cirrhosis-use-disorder': { count: 92336, of: 'people' },
  'runge-2025-liver-transplant': { count: 4236, of: 'people' },
  'fakhoury-2025-alcohol-liver-disease': { count: 66228, of: 'people' },
  'spindle-2021-eaten-vaped-thc': { count: 20, of: 'people' },
  'gorbenko-2025-selonabant-thc': { count: 85, of: 'people' },
  'crippa-2012-acute-effects-medicines': { count: 10, of: 'reports' },
  'rock-2022-deaths-england': { count: 3455, of: 'people' },
  'myran-2025-hospital-care-deaths': { count: 527972, of: 'people' },
  'schoeler-2024-psychosis-like-symptoms': { count: 210283, of: 'people' },
  'schoeler-2022-psychotic-emergency': { count: 233475, of: 'people' },
  'bidwell-2020-concentrates': { count: 121, of: 'people' },
  'rittiphairoj-2025-strong-products': { count: 221097, of: 'people' },
  'choi-2021-poison-centers-older': { count: 5201, of: 'reports' },
  'costa-2027-quitting-tobacco-review': { count: 229034, of: 'people' },
  'mcclure-2026-quitting-with-cannabis': { count: 181, of: 'people' },
  'westmaas-2021-cannabis-quitting': { count: 4535, of: 'people' },
  'gilman-2025-cannabis-quitting-vapes': { count: 261, of: 'people' },
  'morgan-2013-cbd-inhaler-smokers': { count: 24, of: 'people' },
  'hindocha-2018-cbd-withdrawal': { count: 30, of: 'people' },
  'hindocha-2017-joint-with-tobacco': { count: 24, of: 'people' },
  'hindocha-2016-joints-countries': { count: 33687, of: 'people' },
  'meier-2022-toxins-both': { count: 53, of: 'people' },
  'rubenstein-2024-both-us-trend': { count: 706891, of: 'people' },
  'yimer-2024-which-comes-first': { count: 20, of: 'studies' },
  'sanjuan-ortiz-2027-onset-bipolar': { count: 6960517, of: 'people' },
  'jefsen-2023-danish-registers': { count: 6651765, of: 'people' },
  'denissoff-2022-finnish-cohort': { count: 6325, of: 'people' },
  'tourjman-2023-mood-disorders-review': { count: 56, of: 'reports' },
  'zorrilla-2015-stopping-in-mania': { count: 1922, of: 'people' },
  'lagerberg-2021-relapse-first-year': { count: 112, of: 'people' },
  'tyler-2015-bipolar-diary': { count: 24, of: 'people' },
  'pinto-2024-cbd-bipolar-depression': { count: 35, of: 'people' },
  'zuardi-2010-cbd-mania': { count: 2, of: 'people' },
  'jordan-walter-2021-thinking-review': { count: 6, of: 'studies' },
  'bartoli-2019-suicide-attempts': { count: 6375, of: 'people' },
  'smith-2025-suicidal-thoughts': { count: 788, of: 'people' },
  'chisini-2019-gum-disease-review': { count: 13491, of: 'people' },
  'thomson-2008-gum-disease-dunedin': { count: 903, of: 'people' },
  'samman-2024-tooth-decay': { count: 4173, of: 'people' },
  'merrill-2026-tooth-loss': { count: 577848, of: 'people' },
  'chaffee-2023-dry-mouth-teenagers': { count: 976, of: 'people' },
  'jan-2026-mouth-cancer-review': { count: 245594, of: 'people' },
  'moran-2022-dental-numbing': { count: 35, of: 'people' },
  'chrepa-2024-cbd-toothache': { count: 61, of: 'people' },
  'jirasek-2024-cbd-gum-gel': { count: 90, of: 'people' },
  'umpreecha-2023-cbd-mouth-ulcers': { count: 69, of: 'people' },
  'xie-2010-limonene-toothpaste': { count: 408, of: 'people' },
  'cheung-2024-cycling-thc': { count: 14, of: 'people' },
  'ewell-2022-thc-edible-cycling': { count: 9, of: 'people' },
  'docter-2020-cannabis-sport-review': { count: 37, of: 'studies' },
  'aronow-1975-angina-smoking': { count: 10, of: 'people' },
  'elias-2026-daily-steps-heartbeat': { count: 108, of: 'people' },
  'sahinovic-2025-cbd-runners': { count: 25, of: 'people' },
  'bezuglov-2024-cbd-performance-review': { count: 7, of: 'studies' },
  'crossland-2022-cbd-women-athletes': { count: 24, of: 'people' },
  'stauffer-2026-cbd-muscle-injury': { count: 29, of: 'people' },
  'gillham-2026-cbd-doping-test': { count: 36, of: 'people' },
  'xue-2025-activity-meter': { count: 4666, of: 'people' },
  'skumlien-2023-motivation': { count: 274, of: 'people' },
  'kasper-2020-rugby-cbd-survey': { count: 517, of: 'people' },
  'ho-2026-bcp-breath-hold': { count: 14, of: 'people' },
  'xiao-2025-pinene-blood-liver': { count: 953, of: 'people' },
  'amora-silva-2019-bisabolol-mouthwash': { count: 30, of: 'people' },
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
  'kasper-2014-silexan-paroxetine': { count: 135 },
  'peters-2023-cbd-cbg-soreness': null,
}

/** Drawn with users and non-users alike, because the entry does not say how many used cannabis. The page says so. */
export const USERS_UNKNOWN = ['jackson-2016-twins-iq', 'meier-2012-iq', 'zhang-2015-cannabis-lung-cancer']

/** Counts that are two groups of the same paper added up, such as patients and the people they were compared with. */
export const ADDED_UP: Record<string, number[]> = {
  'alvina-2026-cirrhosis-use-disorder': [46168, 46168],
  'fakhoury-2025-alcohol-liver-disease': [33114, 33114],
  'gillham-2026-cbd-doping-test': [31, 5],
  'molina-2018-adhd-young-adults': [547, 258],
  'chesney-2025-withdrawal-psychosis': [44, 68],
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
      { id: 'sahinovic-2025-cbd-runners', text: 'After a hard run, one dose of CBD did not change how well trained runners slept that night. Sleep was a single question the next morning.' },
      { id: 'elias-2026-daily-steps-heartbeat', text: 'On days with cannabis regular users slept as many hours as on days without it. Lot decided which day was which, but nobody took placebo.' },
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
      { id: 'noori-2021-opioid-dose-review', text: 'This is about cancer pain, in people who already took opioids. In 5 trials with 1,536 people, cannabis medicines hardly eased it more than placebo. The review is highly certain of that.' },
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
    slug: 'opioids',
    name: 'opioid painkillers',
    answer: [
      { text: 'Whether cannabis lets people take fewer opioids is not settled. Trials with placebo hardly saw a lower dose, but they told people not to change it. Studies that only watched people disagree.', cites: ['noori-2021-opioid-dose-review', 'slawek-2026-opioid-prescriptions', 'campbell-2018-four-years-opioids'] },
      { text: 'In people treated for opioid addiction, cannabis went with neither more nor less use of other opioids. The early hope that legal cannabis means fewer overdose deaths did not hold once more years were counted.', cites: ['costa-2024-cannabis-opioid-treatment', 'shover-2019-laws-deaths-reversed', 'fink-2026-cannabis-laws-opioids'] },
    ],
    people: [
      { id: 'noori-2021-opioid-dose-review', text: 'The review that shows both sides. In 4 trials with placebo the opioid dose was 3.4 mg of morphine a day lower with cannabis, which may be chance. In 8 observational studies it was 22.5 mg lower. The trials told people to keep their dose and the observational studies were weak, so the certainty is very low.' },
      { id: 'slawek-2026-opioid-prescriptions', text: '204 people in the medical cannabis program of New York got 3.53 mg less opioid a day with a full supply of cannabis. That is little beside an average dose of 73.3 mg, and nobody was assigned to cannabis.' },
      { id: 'campbell-2018-four-years-opioids', text: '1,514 Australians on prescribed opioids were followed for 4 years. Those who used cannabis did not cut their dose or stop opioids more often. Most used illegal cannabis without a doctor.' },
      { id: 'beaulieu-2006-nabilone-after-surgery', text: 'After an operation, people used about the same amount of morphine with nabilone, a THC-like medicine, as with placebo. Those on the higher dose had more pain. There were only 9 to 11 people in each group.' },
      { id: 'king-2026-pain-after-surgery', text: 'After an operation, people who already used cannabis needed more opioids in 18 studies, as many as others in 17 and fewer in 3. The studies were counted and not pooled.' },
      { id: 'hurd-2019-cbd-heroin-craving', text: 'In people who had stopped using heroin, CBD lowered the craving that reminders of drugs set off, more than placebo did. It was a short exploratory trial, and it did not look at whether people went back to heroin.' },
      { id: 'london-2025-cbd-with-buprenorphine', text: 'CBD on top of buprenorphine had no clear advantage over placebo for craving in 30 people in treatment. That is too few to rule out a benefit.' },
      { id: 'costa-2024-cannabis-opioid-treatment', text: 'Across 10 studies with 8,367 people in treatment for opioid addiction, those who used cannabis went back to other opioids neither more nor less often. People chose themselves whether to use it.' },
      { id: 'wilson-2026-mental-health', text: 'A large review of trials found no significant benefit of cannabinoids for opioid use disorder.' },
      { id: 'bachhuber-2014-medical-laws-deaths', text: 'The early study: up to 2010, US states with a medical cannabis law had 24.8% fewer deaths from opioid painkillers than expected. It compares states and does not know who used cannabis.' },
      { id: 'shover-2019-laws-deaths-reversed', text: 'The later study: with the same method and data up to 2017, medical cannabis laws went with 22.7% more deaths. The authors think that neither link is real.' },
      { id: 'fink-2026-cannabis-laws-opioids', text: 'The newest overview, of 43 US studies. Medical cannabis laws went with fewer deaths in early studies only, and for recreational laws the studies disagree. 10 of the 43 had a serious risk of bias.' },
    ],
    lab: [],
    gaps: [
      { text: 'Whether cannabis helps people who want to lower their opioid dose. The trials we hold told everyone to keep it the same.', cites: ['noori-2021-opioid-dose-review'] },
      { note: 'Whether CBD keeps people from going back to heroin or other opioids, and whether any terpene matters here. Our library holds no study that tested either in people.' },
    ],
    safety: [
      { text: 'Among people with cancer pain on opioids, nausea was 1.43 times and vomiting 1.5 times as common with a cannabis medicine as with placebo.', cites: ['noori-2021-opioid-dose-review'] },
      { text: 'People with chronic migraine who used cannabis had headaches from overusing migraine medicines more often, 81% against 41%, and used opioids more often too. Which came first is unknown.', cites: ['zhang-2021-overuse-headache'] },
    ],
    next: ['pain', 'dependence', 'surgery'],
  },
  {
    slug: 'periods',
    name: 'period pain, endometriosis and menopause',
    answer: [
      { text: 'There is no good sign yet that cannabis helps. In the one placebo trial we hold on endometriosis, CBD oil eased pain no more than placebo. For menopause, a review found only 3 studies, and none shows a benefit.', cites: ['anelli-2026-cbd-endometriosis', 'mejia-gomez-2021-menopause-review'] },
      { text: 'Plant oils such as lavender, without cannabis, eased period pain more than placebo in 19 trials, but the scent gives away who got the oil.', cites: ['lee-2018-plant-oils-period-pain'] },
    ],
    people: [
      { id: 'anelli-2026-cbd-endometriosis', text: 'In endometriosis, CBD oil did no better than placebo in 102 women. In both groups about 40% had their pain at least halved. It was not a test of THC.' },
      { id: 'ahmed-2026-endometriosis-registry', text: 'Women at a private clinic who were prescribed cannabis medicines for endometriosis reported less pain over 24 months. Nobody was compared with them, and 42 of the 101 were already using cannabis.' },
      { id: 'lee-2018-plant-oils-period-pain', text: 'This is about plant oils, not cannabis. Smelled, rubbed in or swallowed, they eased period pain more than placebo. Lavender was tested most. The results varied widely, and no trial checked whether women had guessed what they got.' },
      { id: 'mejia-gomez-2021-menopause-review', text: 'For menopause, a search through 564 records found only 3 studies of cannabis. They looked at mood in 10 women, at a link with hot flashes, and at what women expected. None can show whether it helps.' },
      { id: 'haramshahi-2024-lavender-menopause', text: 'This is about lavender oil in capsules, not cannabis. In 72 women after menopause, symptoms eased just as much with placebo. Only problems with sex eased slightly more with lavender.' },
      { id: 'murina-2025-cbd-myrcene-gel', text: 'A gel of CBD and myrcene was tested for pain at the entrance of the vagina, which is not period pain. It eased pain during sex more than placebo on one measure, but not on others.' },
    ],
    lab: [
      { id: 'escudero-lara-2020-thc-endometriosis-mice', text: 'In mice with a model of endometriosis, THC made the belly less sensitive to touch, and cysts grew less. It was given from the day after the operation, and period pain could not be measured.' },
    ],
    gaps: [
      { note: 'Whether cannabis or CBD eases ordinary period pain. Our library holds no trial of it, and none of a single terpene such as linalool or borneol for it.' },
      { note: 'Whether medicines with THC ease endometriosis, and whether any cannabis medicine eases hot flashes. Our library holds no placebo trial of either.' },
    ],
    safety: [
      { text: 'The trial of CBD oil in endometriosis was stopped early, as there was no gain and there were more side effects than with placebo. They were mild, mainly stomach and bowel trouble.', cites: ['anelli-2026-cbd-endometriosis'] },
      { text: 'In women who were prescribed cannabis medicines for endometriosis, 17.8% reported side effects, most often tiredness, lethargy and headache. One was life-threatening.', cites: ['ahmed-2026-endometriosis-registry'] },
      { text: 'Only 2 of the 19 trials of plant oils reported on side effects, so little is known about them.', cites: ['lee-2018-plant-oils-period-pain'] },
    ],
    next: ['pain', 'pregnancy', 'sleep'],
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
    ],
    lab: [],
    gaps: [
      { text: 'Whether smoked or vaporized cannabis eases stiff muscles. The newest review found only one trial of smoked cannabis.', cites: ['hamm-buiar-2026-spasticity-review'] },
      { note: 'Whether the gain that patients feel lasts for years. Our library holds no trial that followed stiff muscles for that long.' },
      { note: 'Whether any terpene plays a part. No study we hold tested that in people with multiple sclerosis.' },
    ],
    safety: [
      { text: 'Over three years of a THC medicine, 32% reported dizziness, against 7% on placebo. Trouble with thinking or perception was reported by 30%, against 4%.', cites: ['zajicek-2013-cupid-progression'] },
    ],
    next: ['movement', 'pain', 'driving'],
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
    slug: 'movement',
    name: 'Parkinson’s disease and tics',
    answer: [
      { text: 'In trials, cannabinoid medicines have not clearly eased Parkinson’s disease, essential tremor or Huntington’s disease more than placebo. The trials were small and short, so a small benefit could have been missed.', cites: ['fernandes-2026-parkinson-review', 'liu-2024-parkinson-cbd-thc', 'kubota-2026-parkinson-pain-oil', 'longardner-2025-essential-tremor', 'santos-de-alencar-2021-cbd-tremor', 'lopez-sendon-moreno-2016-huntington'] },
      { text: 'For tics there is weak evidence of a benefit. A trial of 22 people found one, and a larger one with 97 people could not prove it.', cites: ['mosley-2023-tourette', 'muller-vahl-2023-tics', 'wilson-2026-mental-health'] },
    ],
    people: [
      { id: 'fernandes-2026-parkinson-review', text: 'In 7 trials of Parkinson’s disease, cannabinoid medicines showed no clear benefit for movement, thinking, mood or quality of life. The trials were few and short, and the medicines differed.' },
      { id: 'liu-2024-parkinson-cbd-thc', text: 'An oil with much CBD and a little THC lowered movement problems by 4.57 points, and placebo by 2.77. The gap may be chance. It lasted about 2 weeks.' },
      { id: 'kubota-2026-parkinson-pain-oil', text: 'This trial looked at pain in Parkinson’s disease. In 101 people, an oil with mostly CBD did no better than placebo over 9 weeks. It held very little THC.' },
      { id: 'peball-2020-nabilone-parkinson', text: 'The one trial here with a gain in Parkinson’s disease. Anxiety, sleep and similar complaints got worse by 1.00 point in people who stayed on nabilone and by 2.63 in those switched to placebo. Only people who had already felt better on it were compared.' },
      { id: 'muller-vahl-2023-tics', text: 'Tics fell by at least a quarter in 21.9% of people on a THC and CBD spray and in 9.1% on placebo. With 97 people, that could not prove that the spray works.' },
      { id: 'mosley-2023-tourette', text: 'An oil with THC and CBD lowered tic scores by 8.9 points in severe Tourette syndrome, against 2.5 with placebo. Only 22 people took part, and many can feel whether they got THC.' },
      { id: 'wilson-2026-mental-health', text: 'A review of trials on many conditions found low-certainty evidence of benefit for tics.' },
      { id: 'longardner-2025-essential-tremor', text: 'In essential tremor, capsules with THC and CBD did not clearly reduce shaking. It was a trial of 7 men, and most could tell what they were taking.' },
      { id: 'santos-de-alencar-2021-cbd-tremor', text: 'One dose of CBD did not reduce shaking of the arms in 19 people with essential tremor. It cannot tell what daily use does.' },
      { id: 'lopez-sendon-moreno-2016-huntington', text: 'In 26 people with Huntington’s disease, a THC and CBD spray did not change movement, thinking or behaviour more than placebo. It was built to look for harm first.' },
      { id: 'silkiss-2023-cbd-eyelid-spasm', text: 'In 12 people with eyelid spasms, a form of dystonia, each closing of the eyes became 15.8% shorter with CBD on video. Doctors’ ratings did not clearly improve.' },
    ],
    lab: [
      { id: 'suresh-2024-ocimene-parkinson', text: 'Rats with signs of Parkinson’s disease moved more when they were injected with ocimene, a terpene. It took large doses in a few rats.' },
      { id: 'rahmani-2023-pinene-huntington', text: 'Alpha-pinene helped rats with signs of Huntington’s disease to move better. A poison caused those signs, which is not the inherited disease.' },
    ],
    gaps: [
      { text: 'Whether a gain would last. The trials in Parkinson’s disease ran for 2 to 9 weeks.', cites: ['liu-2024-parkinson-cbd-thc', 'peball-2020-nabilone-parkinson', 'kubota-2026-parkinson-pain-oil'] },
      { note: 'Whether smoked or vaporized cannabis eases tremor, stiffness or tics, and whether any of this holds for children with tics. Our library holds no trial of either.' },
    ],
    safety: [
      { text: 'In Parkinson’s disease, confusion was 4.44 times as likely with cannabinoid medicines as with placebo, and dizziness 2.78 times.', cites: ['fernandes-2026-parkinson-review'] },
      { text: 'In one trial of Parkinson’s disease, 18 of 31 people on a CBD and THC oil felt dizzy, against 6 of 30 on placebo.', cites: ['liu-2024-parkinson-cbd-thc'] },
      { text: 'In a trial of essential tremor, one of 7 men fainted after taking THC and CBD on an empty stomach.', cites: ['longardner-2025-essential-tremor'] },
      { text: 'In severe Tourette syndrome, 8 of 22 people had trouble with thinking while on an oil with THC and CBD.', cites: ['mosley-2023-tourette'] },
    ],
    next: ['muscle-spasms', 'dementia', 'other-medicines'],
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
      { text: 'In a US survey, about 6% of people who use cannabis said they had such attacks of vomiting in the past year.', cites: ['glodosky-2026-vomiting-how-common'] },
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
      { id: 'glodosky-2026-vomiting-how-common', text: 'How common are attacks of vomiting from cannabis? About 6% of 10,255 US users said they had them in the past year. No doctor checked this.' },
      { id: 'swartz-2025-vomiting-emergency-trend', text: 'US emergency visits for vomiting with a cannabis diagnosis rose from 4.4 to 22.3 per 100,000 between 2016 and 2022, with a peak in 2020. Part of the rise may be that doctors now look for it.' },
      { id: 'ruberto-2021-haloperidol-vomiting', text: 'In people with vomiting from cannabis use, an injection of haloperidol eased pain and nausea more than ondansetron, a usual medicine. Only 30 people took part, and nobody got a placebo.' },
      { id: 'dean-2020-capsaicin-vomiting', text: 'A cream with capsaicin, the hot part of chili peppers, did not clearly ease vomiting sickness from cannabis after 30 minutes, but did after 60. Only 30 people took part, and they could probably feel which cream they had.' },
    ],
    lab: [],
    gaps: [
      {
        text: 'How cannabinoid medicines compare with modern drugs such as ondansetron. None of the 23 older trials tested that.',
        cites: ['smith-2015-cochrane-cinv'],
      },
      { note: 'Whether smoked or vaporized flower eases nausea. Our library holds no trial of it, and there may be some we have not found.' },
      { note: 'Whether cannabis is safe for nausea in pregnancy. Our page on pregnancy shows what was found there.' },
      { text: 'What prevents the next attack of vomiting in people who go on using cannabis. The two trials looked only at the first hours.', cites: ['ruberto-2021-haloperidol-vomiting', 'dean-2020-capsaicin-vomiting'] },
    ],
    safety: [
      { text: 'With the capsule, more patients were sedated (18% against 7%) and dizzy (10% against 0%).', cites: ['grimison-2024-cinv'] },
      {
        text: 'In the older trials, people were 6.9 times as likely to quit because of side effects as with placebo. That figure is very uncertain, with a range from 1.96 to 24.',
        cites: ['smith-2015-cochrane-cinv'],
      },
      { text: 'Haloperidol, tested against vomiting from cannabis, caused painful muscle cramps in two of 13 people.', cites: ['ruberto-2021-haloperidol-vomiting'] },
    ],
    next: ['appetite', 'gut', 'pregnancy'],
  },
  {
    slug: 'skin',
    name: 'the skin',
    answer: [
      { text: 'There is little good evidence that cannabis products help the skin. Itch eased slightly in some small trials. Eczema and psoriasis did not clearly improve with CBD alone.', cites: ['sermsaksasithorn-2025-skin-review', 'anumas-2024-cream-dialysis-itch', 'gao-2022-cbd-aspartame-eczema', 'roongpisuthipong-2026-cbd-oil-psoriasis'] },
      { text: 'For wounds and for the blistering disease epidermolysis bullosa we only have reports without a comparison group. Some terpenes can cause skin allergy after contact with air.', cites: ['maida-2021-leg-ulcers', 'schrader-2021-epidermolysis-bullosa-survey', 'schubert-2023-terpene-patch-tests', 'hagvall-2018-oxidized-geraniol'] },
    ],
    people: [
      { id: 'sermsaksasithorn-2025-skin-review', text: 'The broadest review, with 17 studies. Itch was a little lower, but eczema, redness and dry skin did not clearly differ. None of the pooled studies on itch tested THC or CBD, so it says little about cannabis itself.' },
      { id: 'anumas-2024-cream-dialysis-itch', text: 'Itching: in 60 people on dialysis, a cream with cannabis oil brought itch 1.1 points out of 10 lower than the same cream without it. Itch fell a lot with the placebo cream too, and the trial lasted only 4 weeks.' },
      { id: 'gao-2022-cbd-aspartame-eczema', text: 'Eczema: CBD alone did hardly better than placebo, with clear or almost clear skin in 20% against 15%. Mixed with aspartame it was 50%. There were 57 people in three groups, for 14 days.' },
      { id: 'roongpisuthipong-2026-cbd-oil-psoriasis', text: 'Psoriasis: swallowed CBD oil did not clearly improve it in 28 people. Itch eased for a time. The trial was too small to rule out a modest effect.' },
      { id: 'schrader-2021-epidermolysis-bullosa-survey', text: 'Epidermolysis bullosa: most of 71 people who used cannabis products said that pain and itch were better with them. It asked only users, who judged from memory.' },
      { id: 'maida-2021-leg-ulcers', text: 'Wounds: leg ulcers closed in 11 of 14 older people treated with a cannabis preparation. All of them also had pressure bandages, and nobody was compared with them.' },
      { id: 'sack-2020-cannabis-farm-workers', text: 'Harm at work: 26% of 31 workers at a cannabis farm had skin complaints related to the work. 5 of 10 people examined reacted to cannabis in a skin prick test. Nearly all also used cannabis themselves.' },
      { id: 'schubert-2023-terpene-patch-tests', text: 'Terpene allergy: of 5,511 patients of skin clinics, 3.1% reacted to limonene and 8.8% to linalool that had been in contact with air. Some of these reactions may be irritation and not allergy.' },
      { id: 'audrain-2014-oxidized-terpenes-allergy', text: 'Terpene allergy in the UK: 5.0% of 4,731 skin patients reacted to limonene and 5.9% to linalool, both after contact with air. These are patients, not the general public.' },
      { id: 'hagvall-2018-oxidized-geraniol', text: 'Terpene allergy: 1% of 1,476 skin patients reacted to fresh geraniol, and up to 8% once it had been in contact with air.' },
      { id: 'jacob-2011-bisabolol-allergy-children', text: 'Terpene allergy in children: 4 of 7 who had not tolerated a moisturizer reacted to the bisabolol in it. It shows that this allergy exists, not how common it is.' },
      { id: 'andersen-2006-bisabolol-skin', text: 'Creams with bisabolol did not calm irritated skin better than no treatment in healthy people. Irritation made on purpose is not eczema.' },
    ],
    lab: [
      { id: 'luo-2024-borneol-itch', text: 'In mice, borneol calmed itch. A small part with patients compared it with menthol, but the summary does not say how many took part.' },
      { id: 'antunes-2025-terpenes-itch', text: 'In mice, camphene and bisabolol lowered itch from histamine, but only as an injection at the highest dose.' },
      { id: 'eddin-2022-bisabolol-review', text: 'A review of bisabolol, mostly in cells and animals. The few trials in people used mixtures, so nothing can be credited to bisabolol alone.' },
    ],
    gaps: [
      { note: 'Whether cannabis or CBD does anything for acne. Our library holds no proper trial of it. For epidermolysis bullosa there is a newer trial against placebo, but we could see only its title and not its result.' },
      { note: 'How often cannabis itself causes an allergic rash from contact. We found only reports on a few people.' },
    ],
    safety: [
      { text: 'Contact with air matters. Geraniol caused more skin reactions after it than fresh. Limonene and linalool were tested only after contact with air, and both caused reactions.', cites: ['hagvall-2018-oxidized-geraniol', 'schubert-2023-terpene-patch-tests', 'audrain-2014-oxidized-terpenes-allergy'] },
      { text: 'People who work with cannabis can become allergic to it. In one farm the airways were affected more often than the skin, 65% against 26%.', cites: ['sack-2020-cannabis-farm-workers'] },
      { text: 'Of the people with epidermolysis bullosa who used cannabis products, 44% had a dry mouth and 29% coughed or wheezed.', cites: ['schrader-2021-epidermolysis-bullosa-survey'] },
    ],
    next: ['inflammation', 'pain', 'opioids'],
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
      { text: 'US emergency visits for vomiting with a cannabis diagnosis rose from 4.4 per 100,000 in 2016 to 22.3 in 2022. Some of that may be better recognition.', cites: ['swartz-2025-vomiting-emergency-trend'] },
      { text: 'In a US survey, about 6% of people who use cannabis said they had attacks of severe nausea and vomiting from it in the past year.', cites: ['glodosky-2026-vomiting-how-common'] },
    ],
    next: ['inflammation', 'nausea', 'appetite'],
  },
  {
    slug: 'appetite',
    name: 'appetite',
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
      { id: 'alizadeh-2022-bcp-food-addiction', text: 'The terpene beta-caryophyllene did not change appetite or body shape in 52 women with obesity and food addiction. It was a capsule, not cannabis.' },
    ],
    lab: [],
    gaps: [
      { note: 'Whether smoked or vaporized cannabis helps people who are ill regain weight. Our library holds no trial of that.' },
      { text: 'Why people who used cannabis gained less weight in a US survey. It could not show the reason.', cites: ['alshaarawy-2019-body-weight'] },
    ],
    safety: [
      { text: 'In people with AIDS, the THC medicine made some feel high, dizzy or unclear in their thinking.', cites: ['beal-1995-dronabinol-aids'] },
      { text: 'Less appetite was among the most common side effects when people with a severe epilepsy took purified CBD.', cites: ['devinsky-2018-lennox-gastaut'] },
    ],
    next: ['diabetes', 'nausea', 'cancer'],
  },
  {
    slug: 'exercise',
    name: 'sport and exercise',
    answer: [
      { text: 'No trial here shows that cannabis with THC makes people perform better. Smoked or vaped THC lowered cycling power in one small trial, and a THC edible made no difference in another.', cites: ['cheung-2024-cycling-thc', 'ewell-2022-thc-edible-cycling', 'docter-2020-cannabis-sport-review'] },
      { text: 'CBD has not clearly improved endurance, strength or recovery. Trials of sore muscles disagree, and all were small.', cites: ['sahinovic-2025-cbd-runners', 'crossland-2022-cbd-women-athletes', 'bezuglov-2024-cbd-performance-review', 'stauffer-2026-cbd-muscle-injury', 'peters-2023-cbd-cbg-soreness'] },
    ],
    people: [
      { id: 'cheung-2024-cycling-thc', text: 'After smoking or vaping THC cannabis, people produced less power in 20 minutes of hard cycling than after none. Their hearts also beat faster in easy cycling. There was no placebo.' },
      { id: 'ewell-2022-thc-edible-cycling', text: 'A THC edible did not change power in a 20-minute cycling test, 251 watts against 253 with placebo. With only 9 people, a modest loss could have been missed.' },
      { id: 'docter-2020-cannabis-sport-review', text: 'Of 46,202 athletes in surveys, about 23.4% had used cannabis in the past 12 months. Two studies found worse performance and two found no difference.' },
      { id: 'sahinovic-2025-cbd-runners', text: 'One dose of CBD did not change how long 25 runners could keep going. Next-day soreness and sleep did not differ from placebo either.' },
      { id: 'bezuglov-2024-cbd-performance-review', text: 'A review of 7 small placebo trials of CBD. It reports hints of a gain in a few fitness values, but none in strength or recovery.' },
      { id: 'crossland-2022-cbd-women-athletes', text: 'CBD around a hard leg exercise did not bring back strength faster or lower tiredness in 24 trained women. This trial is also counted in the review of CBD trials on this page.' },
      { id: 'stauffer-2026-cbd-muscle-injury', text: 'Worst pain two days after a hard leg exercise was 47.8 out of 100 with CBD and 61.6 with placebo. The paper does not test whether that could be chance, and recovery was not clearly faster.' },
      { id: 'peters-2023-cbd-cbg-soreness', text: 'A powder with CBD, CBG and other ingredients did not clearly lower soreness at 24, 48 or 72 hours. At 48 hours sore muscles got a little less in the way of daily life.' },
      { id: 'ho-2026-bcp-breath-hold', text: 'Divers held their breath 11.72% longer after a capsule of beta-caryophyllene, a terpene. The capsule held no cannabis, and nobody has repeated the trial.' },
      { id: 'aronow-1975-angina-smoking', text: 'In people with chest pain from heart disease, the pain came on 50% sooner during exercise after one cannabis cigarette. The study is old and had 10 people.' },
      { id: 'elias-2026-daily-steps-heartbeat', text: 'Regular users walked as many steps and slept as long on cannabis days as on days without. They had 9% fewer extra heartbeats, which may come from withdrawal on the days without.' },
      { id: 'xue-2025-activity-meter', text: 'With an activity meter on, people who had used cannabis in the past 30 days did not sit more or do less hard activity. This cannot show cause.' },
      { id: 'skumlien-2023-motivation', text: 'Users were not less motivated than others, and they worked just as hard for a reward in a test. They were sober, and the test meant pressing buttons.' },
      { id: 'kasper-2020-rugby-cbd-survey', text: '26% of professional rugby players had used CBD, mostly for recovery, pain and sleep. 68% of them felt that it helped, but there was no comparison.' },
      { id: 'gillham-2026-cbd-doping-test', text: 'After 10 weeks of a CBD product with other cannabinoids in it, two that are banned in sport turned up in urine. Exercise raised the share of samples with them. THC was not found.' },
    ],
    lab: [],
    gaps: [
      { note: 'Whether cannabis or CBD improves the sleep of athletes. Our library holds no trial built for that question, only trials that asked about sleep on the side.' },
      { text: 'What regular use does to training over months. The trials of THC here tested single sessions, in 14 and 9 people.', cites: ['cheung-2024-cycling-thc', 'ewell-2022-thc-edible-cycling'] },
    ],
    safety: [
      { text: 'In people with heart disease, cannabis smoke brought on chest pain sooner during exercise.', cites: ['aronow-1975-angina-smoking'] },
      { text: 'A heart attack was 4.8 times as likely in the hour after smoking cannabis as at other times. That rests on 9 people, and it was not a study of sport.', cites: ['mittleman-2001-heart-attack-trigger'] },
      { text: 'CBD products can hold cannabinoids that are banned in sport. After 10 weeks of one product, 74% of urine samples held CBG and 84% held CBDV after exercise.', cites: ['gillham-2026-cbd-doping-test'] },
      { text: 'In a trial with runners, 6 of 10 mild side effects came with the higher dose of CBD, such as sleepiness.', cites: ['sahinovic-2025-cbd-runners'] },
    ],
    next: ['heart', 'pain', 'sleep'],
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
    slug: 'adhd',
    name: 'ADHD',
    harmsFirst: true,
    answer: [
      { text: 'There is no good evidence that cannabis helps with ADHD. The one placebo trial in our library had 30 adults, and a THC and CBD spray did no better than placebo on its main test.', cites: ['cooper-2017-nabiximols-adhd'] },
      { text: 'People with ADHD use cannabis more often, and have a cannabis use disorder nearly three times as often as people without ADHD (2.85 times). That is a link, and does not show why.', cites: ['froude-2024-adhd-use-disorder', 'molina-2018-adhd-young-adults'] },
    ],
    people: [
      { id: 'cooper-2017-nabiximols-adhd', text: 'A THC and CBD spray did no better than placebo on a test of attention and movement. Hyperactivity looked a little better, but that did not hold once the number of tests was counted in. 30 adults are too few to find a small effect.' },
      { id: 'froude-2024-adhd-use-disorder', text: 'Of people with ADHD, 26.9% had had a cannabis use disorder at some time, and 19.2% had one at the time of the study. The studies differ widely.' },
      { id: 'molina-2018-adhd-young-adults', text: 'Children with ADHD were followed into adulthood. 22.4% of them then used cannabis daily, against 10.9% of former classmates. Family and home may explain part of the gap.' },
      { id: 'cawkwell-2021-adhd-youth', text: 'Cannabis did not clearly add to the trouble that young people with ADHD have on tests of thinking. In one study, those who had begun before age 16 did worse than those who began later. All 11 studies were small.' },
      { id: 'ittiphakorn-2023-adhd-registry', text: 'Adults with ADHD on prescribed cannabis reported less anxiety and better sleep. Nobody was compared with them, most used cannabis already, and ADHD itself was not scored.' },
      { id: 'lovell-2020-long-term-thinking', text: 'Not about ADHD, but about attention after years of frequent use. After a break, the gap to other adults was small and may be chance. Memory and decisions were worse.' },
      { id: 'scott-2018-thinking-young-people', text: 'Not about ADHD either. Young people who often used cannabis did a little worse on tests of thinking. After more than 72 hours without it, the gap was no longer clear.' },
      { id: 'tadesse-2024-pregnancy-autism', text: 'Another question: children whose mothers used cannabis in pregnancy had ADHD a little more often (1.13). It is a link, not proof of a cause.' },
      { id: 'wilson-2026-mental-health', text: 'A review of trials on many conditions found too little data on ADHD to pool.' },
    ],
    lab: [
      { id: 'moore-2026-pinene-limonene-attention', text: 'THC made rats less attentive. Alpha-pinene made it worse at a high dose and eased some of it at lower ones.' },
    ],
    gaps: [
      { note: 'Whether cannabis or CBD alone eases ADHD over months. Our library holds no trial with a comparison group that lasted that long, and none in children.' },
      { text: 'Whether ADHD leads to more cannabis use, or both come from something else. The studies here show links only.', cites: ['froude-2024-adhd-use-disorder', 'molina-2018-adhd-young-adults'] },
    ],
    safety: [
      { text: 'People with ADHD had a cannabis use disorder more often than people without it: 2.85 times the risk over a lifetime.', cites: ['froude-2024-adhd-use-disorder'] },
      { text: 'On prescribed cannabis, 11 of 68 adults with ADHD reported 61 side effects. Trouble sleeping and trouble concentrating were among the most common.', cites: ['ittiphakorn-2023-adhd-registry'] },
      { text: 'In the trial of a THC and CBD spray, one person of the 15 who used it had a serious side effect, muscle spasms.', cites: ['cooper-2017-nabiximols-adhd'] },
    ],
    next: ['dependence', 'teenagers', 'memory'],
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
      { text: 'In pooled studies, young people who often used cannabis did a little worse on tests of thinking. After more than 72 hours without it, the gap was no longer clear.', cites: ['scott-2018-thinking-young-people'] },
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
      { id: 'scott-2018-thinking-young-people', text: 'Across 69 studies, young people who used cannabis often did a little worse on tests of thinking. In the 15 studies that asked for more than 72 hours without cannabis, the gap was small and no longer clear.' },
      { id: 'lovell-2020-long-term-thinking', text: 'Adults who had used cannabis on most days for years were tested after a break. They did a little worse on memory and planning, and moderately worse on making decisions.' },
      { id: 'chesney-2025-cbd-before-cannabis', text: 'This is about people with schizophrenia. After cannabis they remembered 4.8 of 12 words, and only 3.5 if they had taken CBD before it. CBD did not protect memory.' },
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
      { id: 'elias-2026-daily-steps-heartbeat', text: 'Regular users had 9% fewer extra heartbeats on days with cannabis than on days without. Leaving it for a day may itself have caused some, so this does not show that cannabis helps the heart.' },
      { id: 'aronow-1975-angina-smoking', text: 'In people with heart disease, chest pain during exercise came on 50% sooner after one cannabis cigarette. The trial is old and had only 10 people.' },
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
    slug: 'liver',
    name: 'the liver',
    harmsFirst: true,
    answer: [
      { text: 'CBD in large daily amounts can raise liver enzymes, a sign of strain on the liver. That happened more often with higher amounts and with epilepsy medicines, above all valproate. In the pooled trials no liver injury was severe.', cites: ['lo-2023-cbd-liver-review', 'florian-2025-cbd-liver', 'miller-2020-dravet', 'thiele-2021-tuberous-sclerosis'] },
      { text: 'For cannabis itself the results disagree. Fatty liver was less common in some people who used it, but not in all studies, and marked scarring did not clearly come faster. None of this shows that cannabis protects or harms the liver.', cites: ['farooqui-2019-liver-scarring-review', 'zhou-2026-metabolic-disease-uk', 'hezode-2008-hepatitis-c-fatty-liver', 'brunet-2013-hiv-hepatitis-c-progression'] },
    ],
    people: [
      { id: 'lo-2023-cbd-liver-review', text: 'The best overview of CBD. In 12 trials the odds of raised liver enzymes were 5.85 times as high as with placebo. No case was reported in adults on less than 300 mg a day, but the abstract does not say how many such people there were.' },
      { id: 'florian-2025-cbd-liver', text: 'A trial in healthy people. 8 of 151 on CBD had liver enzymes above three times the normal limit within four weeks, and none of 50 on placebo.' },
      { id: 'watkins-2021-cbd-healthy-liver', text: 'Without other medicines, 7 of 16 healthy adults on 1,500 mg of CBD a day had a raised liver enzyme. There was no placebo group.' },
      { id: 'kaufmann-2023-cbd-users-liver', text: 'People who used CBD products took 50.3 mg a day on average. Raised values were about as common as in the general population. Companies that sell CBD paid for the study, and nobody without CBD was tested.' },
      { id: 'scarborough-2026-advanced-cancer-liver', text: 'In advanced cancer, medicines with up to 600 mg of CBD a day did not raise liver enzymes. It lasted 28 days.' },
      { id: 'miller-2020-dravet', text: 'Liver values rose in 16 children on CBD and in none on placebo. All 16 also had the epilepsy medicine valproate.' },
      { id: 'thiele-2021-tuberous-sclerosis', text: 'Liver values rose in 28 people on CBD (18.9%) and in nobody on placebo. The amounts were high, and most of the 28 also had valproate.' },
      { id: 'taylor-2019-cbd-damaged-liver', text: 'After one dose, people with severe liver damage had 5.15 times as much CBD in the blood as healthy people. What daily use does to them was not tested.' },
      { id: 'farooqui-2019-liver-scarring-review', text: 'In pooled studies fatty liver was less common in people who used cannabis. Scarring in hepatitis C was not clearly more common, but the range is very wide. Almost everyone comes from one set of hospital records.' },
      { id: 'zhou-2026-metabolic-disease-uk', text: 'Among 91,002 people, those who used cannabis did not get fatty liver clearly more or less often. The abstract gives no figure for it.' },
      { id: 'hezode-2008-hepatitis-c-fatty-liver', text: 'In hepatitis C the result points the other way. The odds of a very fatty liver were 2.1 times as high in people who smoked cannabis every day. All was measured at one time.' },
      { id: 'brunet-2013-hiv-hepatitis-c-progression', text: 'Scarring of the liver did not clearly come faster with more joints. Diagnosed cirrhosis or liver failure was slightly more common, which faded when only earlier smoking was counted.' },
      { id: 'alvina-2026-cirrhosis-use-disorder', text: 'With cirrhosis and a cannabis use disorder, the odds of intensive care were 1.400 times as high as with cirrhosis alone. The records did not show how much people drank.' },
      { id: 'sobotka-2021-cirrhosis-hospital', text: 'Here people with cirrhosis who used cannabis died in hospital less often, at 0.68 times. Some came in with confusion caused by the liver more often. Cannabis use was noted in few people.' },
      { id: 'runge-2025-liver-transplant', text: 'After a liver transplant, those who had used cannabis got more opioids in the first 48 hours. Deaths within 90 days did not clearly differ, but only 125 of them were studied.' },
      { id: 'fakhoury-2025-alcohol-liver-disease', text: 'With an alcohol use disorder, liver disease was recorded 0.60 times as often in those with a cannabis use disorder too. They may simply have drunk less.' },
      { id: 'xiao-2025-pinene-blood-liver', text: 'People with more pinene and limonene in the blood more often had signs of fatty liver. These terpenes are also in food and scented products, and the abstract does not mention cannabis.' },
      { id: 'braun-2024-asco-guideline', text: 'Experts advise people with cancer against 300 mg or more of CBD a day for symptoms. A benefit is not proven, and liver values can rise.' },
    ],
    lab: [
      { id: 'kim-2014-camphene-liver', text: 'Mice on a fatty diet had less fat in the liver with camphene, a terpene, in their food. Nothing like it was tested in people.' },
    ],
    gaps: [
      { text: 'What CBD does to a damaged liver when it is used every day. In the one study on this, each person got a single dose.', cites: ['taylor-2019-cbd-damaged-liver'] },
      { note: 'Whether CBD from a shop strains the liver over years, and whether eaten or smoked cannabis matters for the liver. Our library holds no trial of cannabis itself as a medicine for a liver disease.' },
    ],
    safety: [
      { text: 'In healthy adults on 1,500 mg of CBD a day, 5 of 16 had a liver enzyme more than 5 times above the limit. Some people with raised values had fever, vomiting or stomach pain.', cites: ['watkins-2021-cbd-healthy-liver'] },
      { text: 'With moderate liver damage 2.45 times as much CBD was in the blood as in healthy people, and with severe damage 5.15 times.', cites: ['taylor-2019-cbd-damaged-liver'] },
      { text: 'An expert panel for cancer care advises against 300 mg or more of CBD a day for symptoms, because a benefit is not proven and liver values can rise.', cites: ['braun-2024-asco-guideline'] },
    ],
    next: ['other-medicines', 'epilepsy', 'alcohol'],
  },
  {
    slug: 'diabetes',
    name: 'diabetes and weight',
    answer: [
      { text: 'People who use cannabis tend to gain less weight and have type 2 diabetes less often. That may come from who they are: in Sweden the gap in diabetes was gone once age was allowed for, and a study of genes found no effect on weight.', cites: ['alshaarawy-2019-body-weight', 'mousavi-2023-type-2-diabetes', 'danielsson-2016-type-2-diabetes', 'alayash-2021-genes-weight'] },
      { text: 'With type 1 diabetes the signs point to harm: people who used cannabis more often had ketoacidosis, a dangerous build-up of acid in the blood. The studies are few and weak.', cites: ['porr-2020-diabetes-review', 'kinney-2020-ketoacidosis'] },
    ],
    people: [
      { id: 'porr-2020-diabetes-review', text: 'In type 1 diabetes, ketoacidosis was about twice as likely with cannabis use (1.98) and long-term blood sugar was a little worse. The review found only 6 studies, rated poor to fair.' },
      { id: 'kinney-2020-ketoacidosis', text: 'Another group of 932 adults with type 1 diabetes points the same way (2.5), but the range runs from 1.0 to 5.9 and rests on 61 people who used cannabis.' },
      { id: 'mousavi-2023-type-2-diabetes', text: 'Pooled, people who used cannabis had about half the odds of type 2 diabetes (0.48). Most of it comes from surveys at one moment, which cannot show what came first.' },
      { id: 'danielsson-2016-type-2-diabetes', text: 'Of 17,833 Swedish adults, those who had ever used cannabis got diabetes less often (0.68), until their younger age was allowed for (0.94). Few used it regularly, so an effect of that could be missed.' },
      { id: 'alshaarawy-2019-body-weight', text: 'Weight rose in every group of about 33,000 US adults over three years, but less in those who used cannabis. People reported their own weight, and other habits may explain the gap.' },
      { id: 'alayash-2021-genes-weight', text: 'Gene variants that go with cannabis use did not go with more or less body weight, in data on up to 322,154 people. This is indirect and says nothing about how much people used.' },
      { id: 'jadoon-2016-type-2-diabetes', text: 'CBD did no better than placebo in 62 people with type 2 diabetes. Blood sugar fell by 1.2 mmol/L more with another cannabinoid, THCV. That was one of many extra measures and may be chance.' },
      { id: 'smith-2025-thcv-weight', text: 'A strip with THCV and CBD went with 2.6 to 4.1 kg less weight after 90 days, and no clear change in blood sugar. Only 44 people finished, and the figures in the paper do not add up.' },
      { id: 'alizadeh-2022-bcp-food-addiction', text: 'No cannabis here: the terpene beta-caryophyllene did not change body composition or appetite in 52 women with obesity.' },
      { id: 'zhou-2026-metabolic-disease-uk', text: 'People who used cannabis got type 2 diabetes less often, at 0.82 times the rate. But in those with a body mass index over 30, moderate use went with more metabolic disease. The study does not show a cause.' },
    ],
    lab: [],
    gaps: [
      { text: 'Whether THCV lowers blood sugar or weight. One trial saw lower blood sugar with it alone, another with CBD added did not. Both were small.', cites: ['jadoon-2016-type-2-diabetes', 'smith-2025-thcv-weight'] },
      { note: 'What smoked or eaten cannabis does to blood sugar in people with diabetes. Our library holds no trial of that.' },
    ],
    safety: [
      { text: 'Diabetic ketoacidosis was about twice as likely in people with type 1 diabetes who used cannabis (1.98, range 1.01 to 3.91). Whether cannabis was the cause is not known.', cites: ['porr-2020-diabetes-review'] },
      { text: 'In one study of 1,184 people with type 2 diabetes, cannabis use went with more heart attacks, kidney disease and blocked leg arteries.', cites: ['porr-2020-diabetes-review'] },
      { text: '7 of 9 people who used strips with THCV and CBD tested positive for THC, although they said that they had not used any.', cites: ['smith-2025-thcv-weight'] },
    ],
    next: ['appetite', 'heart', 'other-medicines'],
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
    slug: 'bipolar',
    name: 'bipolar disorder',
    urgent: 'If you are in danger or have thoughts of suicide, contact your local emergency number or a crisis line now. The same goes if you are worried about someone else.',
    harmsFirst: true,
    answer: [
      { text: 'In studies that followed people over time, those who used cannabis got bipolar disorder more often, and those who already had it often did worse if they used cannabis. These are links. They do not prove that cannabis is the cause.', cites: ['sanjuan-ortiz-2027-onset-bipolar', 'jefsen-2023-danish-registers', 'tourjman-2023-mood-disorders-review', 'zorrilla-2015-stopping-in-mania'] },
      { text: 'CBD has not been shown to help. In the one trial, with 35 people in a depression, it did no better than placebo.', cites: ['pinto-2024-cbd-bipolar-depression'] },
    ],
    people: [
      { id: 'sanjuan-ortiz-2027-onset-bipolar', text: 'Pooling 8 studies over time, people who used cannabis were 2.46 times as likely to get bipolar disorder later. That figure does not allow for other causes, such as other drugs or illness in the family.' },
      { id: 'jefsen-2023-danish-registers', text: 'In Danish registers, bipolar disorder was diagnosed 2.96 times as often in men with a cannabis use disorder and 2.54 times as often in women. It says little about light use.' },
      { id: 'denissoff-2022-finnish-cohort', text: 'Finnish teenagers who had used cannabis later got bipolar disorder more often. Once drinking, smoking and other drugs were counted in, the link was no longer clear. Only 66 people in all got the diagnosis.' },
      { id: 'tourjman-2023-mood-disorders-review', text: 'A Canadian task force found that cannabis use in bipolar disorder went with more severe depression, mania and psychosis and with poorer functioning. People who are more ill may also use more cannabis.' },
      { id: 'zorrilla-2015-stopping-in-mania', text: 'Of 1,922 people with a manic or mixed episode, those who stopped using cannabis did about as well over 2 years as those who never used it. Those who went on did worse. It cannot show that stopping was the reason.' },
      { id: 'lagerberg-2021-relapse-first-year', text: 'In the first year of treatment, harmful cannabis use did not clearly predict a relapse, while harmful alcohol use did. The cannabis groups had only 17 people each, so a real difference may have been missed.' },
      { id: 'tyler-2015-bipolar-diary', text: '24 people kept a diary for 6 days. After cannabis they felt better, but also had slightly more symptoms of mania and of depression. There was no comparison group.' },
      { id: 'pinto-2024-cbd-bipolar-depression', text: 'With CBD on top of their treatment, depression scores fell by 15.38 points, and with placebo by 14.56. With 35 people, a real benefit could have been missed.' },
      { id: 'zuardi-2010-cbd-mania', text: 'CBD alone did not ease mania in two people in hospital. Two people cannot show whether a medicine works.' },
      { id: 'miranda-2026-thc-thinking', text: 'People with bipolar disorder who used cannabis did as well on tests of attention as healthy people. In the trial part, the summary does not report that THC did better than placebo in people with bipolar disorder.' },
      { id: 'jordan-walter-2021-thinking-review', text: 'Of 6 studies on thinking in bipolar disorder, 2 found better results in people who use cannabis, 3 no difference and 1 worse results. None can show cause.' },
      { id: 'bartoli-2019-suicide-attempts', text: 'In people with bipolar disorder, a cannabis use disorder went with 1.35 times the odds of a past suicide attempt. The authors call the link weak, and it is not known what came first.' },
      { id: 'smith-2025-suicidal-thoughts', text: 'When people with bipolar disorder used more cannabis than usual, they had slightly more suicidal thoughts at the next check. The effect was small, and it does not prove a cause.' },
      { id: 'wilson-2026-mental-health', text: 'A review of 54 trials on mental health found too little data on bipolar disorder to pool.' },
      { id: 'schoeler-2016-continued-use-psychosis', text: 'This review is about psychosis, not bipolar disorder. There too, people who went on using cannabis relapsed more often than people who stopped.' },
    ],
    lab: [],
    gaps: [
      { note: 'Whether cannabis or THC helps or harms mood in bipolar disorder. Our library holds no trial that gave people either of them and then followed their mood.' },
      { text: 'Whether CBD helps at another dose or over a longer time. The one trial had 35 people and measured depression after 8 weeks, and the report on mania had two.', cites: ['pinto-2024-cbd-bipolar-depression', 'zuardi-2010-cbd-mania'] },
    ],
    safety: [
      { text: 'People with bipolar disorder who went on using cannabis after a manic episode had new episodes more often than people who never used it.', cites: ['zorrilla-2015-stopping-in-mania'] },
      { text: 'The link with bipolar disorder that comes with psychosis was stronger, at 4.05 times the rate in people with a cannabis use disorder.', cites: ['jefsen-2023-danish-registers'] },
      { text: 'A large review concludes that the evidence supports avoiding cannabis for people prone to mental illness.', cites: ['solmi-2023-umbrella'] },
      { text: 'In the trial of CBD, mania and other side effects were not clearly more common than with placebo over 12 weeks. With 35 people, a rare harm would not show.', cites: ['pinto-2024-cbd-bipolar-depression'] },
    ],
    next: ['depression', 'psychosis', 'other-medicines'],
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
      { text: 'Among people who already have a psychosis, those who went on using cannabis relapsed more than those who stopped.', cites: ['schoeler-2016-continued-use-psychosis'] },
      { text: 'CBD has not been shown to be a good treatment. A review of 8 trials found no clear benefit, and another of 5 trials found a small one.', cites: ['marchi-2026-cbd-psychosis-meta', 'di-francesco-2026-cbd-schizophrenia-meta'] },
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
        text: 'One dose of THC caused temporary psychosis-like symptoms in healthy people. Most of the studies gave it into a vein, which acts more strongly than inhaling. In healthy people CBD caused none, and did not consistently soften the effects of THC.',
      },
      {
        id: 'solmi-2023-umbrella',
        text: 'This review of many pooled analyses links cannabis with psychosis in adolescents (1.71 times the odds). It rates the evidence as highly suggestive, and as convincing when only studies that follow people over time are counted. It says that the evidence supports avoiding cannabis for people prone to mental illness.',
      },
      { id: 'schoeler-2016-continued-use-psychosis', text: 'Across 24 studies, people with psychosis who went on using cannabis relapsed more than those who stopped. Those who stopped relapsed about as often as people who did not use it. They may have been less ill to begin with.' },
      { id: 'chesney-2025-withdrawal-psychosis', text: 'In 68 people from health records, psychosis began soon after they stopped cannabis, mostly daily users who stopped suddenly. For some it may be coincidence. Later, those who stayed away from cannabis relapsed less often than those who went back to it.' },
      { id: 'marchi-2026-cbd-psychosis-meta', text: 'As a treatment, CBD showed no clear benefit in 8 trials with 288 people. The authors rate the evidence as low to very low in quality.' },
      { id: 'di-francesco-2026-cbd-schizophrenia-meta', text: 'Added to usual treatment, CBD lowered symptoms by 1.914 points more than placebo, from starting scores of 53.15 to 79.97. That is small, and it rests on 5 trials with 204 people, two of them with a high risk of bias.' },
      { id: 'chesney-2025-cbd-before-cannabis', text: 'CBD did not shield people with schizophrenia from the effects of cannabis. Taken before inhaling it, symptoms rose more and memory was worse than after placebo. It was a laboratory test in 30 people, nearly all men.' },
    ],
    lab: [],
    gaps: [
      { note: 'Whether any terpene changes the risk. Our library holds no study of it.' },
      {
        text: 'How much of the link is inherited. The largest comparison we hold did not allow for family history.',
        cites: ['di-forti-2019-psychosis'],
      },
      { text: 'Whether CBD helps some people with psychosis, or helps over longer times. The longest trial in the reviews lasted 12 weeks.', cites: ['marchi-2026-cbd-psychosis-meta', 'di-francesco-2026-cbd-schizophrenia-meta'] },
    ],
    safety: [
      {
        text: 'One dose of THC caused psychosis-like symptoms in healthy people, with a large average effect. Most of the studies gave it into a vein. The symptoms were short-lived and are not a diagnosis of psychosis.',
        cites: ['hindley-2020-thc-symptoms'],
      },
      { text: 'In people with schizophrenia, CBD taken before cannabis did not protect. A large rise in symptoms was seen in 7 of 30 people after CBD and in none after placebo.', cites: ['chesney-2025-cbd-before-cannabis'] },
      { text: 'Psychosis has been reported within days or weeks after heavy users suddenly stopped cannabis. How often that happens is not known.', cites: ['chesney-2025-withdrawal-psychosis'] },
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
    slug: 'older-people',
    name: 'getting older',
    harmsFirst: true,
    answer: [
      { text: 'Older people on medicines with THC were more often dizzy, drowsy and unsteady than those in the comparison groups. Falls and serious side effects were not clearly more common in the trials, but the trials were not good at finding them.', cites: ['velayudhan-2024-side-effects-older', 'velayudhan-2021-safety-over-50'] },
      { text: 'In Ontario and California, emergency visits of older people because of cannabis, or with cannabis recorded, rose strongly. Those who needed such care in Ontario had more falls in the years after it. That does not show that cannabis was the cause.', cites: ['stall-2024-older-poisonings-edibles', 'han-2023-california-older-visits', 'myran-2026-falls-after-cannabis-visit'] },
    ],
    people: [
      { id: 'velayudhan-2024-side-effects-older', text: 'The largest review, with 58 trials. THC brought more dizziness, drowsiness and unsteadiness, and more trouble with thinking. Falls and injuries were not clearly more common, but only 15 trials with THC alone could be compared on that.' },
      { id: 'velayudhan-2021-safety-over-50', text: 'An earlier review by the same team. With THC and CBD together, more people stopped because of side effects. With CBD alone side effects were not clearly more common, though most of that evidence is of low quality.' },
      { id: 'ahmed-2014-thc-tablet-older', text: 'One of the few trials with only older people. A tablet with 6.5 mg of THC brought more side effects than one with 3 mg, most often drowsiness. It was one tablet at a time in healthy people.' },
      { id: 'nielsen-2025-older-poor-appetite', text: 'A spray with THC and CBD did not make older people with a poor appetite eat more than placebo. The trial looked at a single day.' },
      { id: 'myran-2026-falls-after-cannabis-visit', text: 'After an emergency visit because of cannabis, 13.0% came back with a fall within 3 years, against 7.6% of other emergency patients. It says little about people who use less and never need such care.' },
      { id: 'babu-2026-falls-blood-tests', text: 'Of people treated after a fall, 9.1% had cannabinoids in their blood. Their injuries were not clearly worse. With only 25 such people, a real link could be missed.' },
      { id: 'stall-2024-older-poisonings-edibles', text: 'Emergency visits for cannabis poisoning were 3.08 times as common once edibles were on sale as before cannabis was legal. Whether edibles were the reason cannot be told.' },
      { id: 'han-2023-california-older-visits', text: 'Emergency visits with cannabis among the diagnoses rose from 366 in 2005 to 12,167 in 2019. Cannabis need not have been the reason for the visit.' },
      { id: 'han-2026-older-use-disorder', text: '8.9% had used cannabis in the past 12 months, and 11.4% of those met the criteria for a cannabis use disorder. People answered about themselves.' },
      { id: 'berete-2025-older-medicine-interactions', text: 'With medicines where the dose is critical, poisonings were 2.61 times as common in people with medical cannabis, though still rare. With warfarin, bleeding was not clearly more common.' },
      { id: 'sznitman-2025-thinking-over-60', text: 'People who had once used cannabis did better in tests of thinking, and those who still used it did worse than former users. Education and money may explain much of the better scores.' },
      { id: 'ding-2026-memory-complaints-women', text: 'Women who had smoked cannabis, mostly when young, more often said that their memory and thinking had changed. Nobody tested their memory.' },
      { id: 'di-ciano-2026-thinking-after-smoking', text: '60 minutes after smoking, people did worse in a test of attention and planning and better in a word test. There was no placebo, and all were used to cannabis.' },
      { id: 'di-ciano-2024-older-drivers', text: 'In a driving simulator, older people weaved about 2 cm more 30 minutes after smoking. After 180 minutes that was no longer seen, but they still felt less able to drive.' },
      { id: 'delaporte-2026-delirium-after-surgery', text: 'After a major operation, confusion was recorded in 19.0% of those who used cannabis and in 11.7% of the others. The gap did not hold up in closer checks, and only 79 people used cannabis.' },
      { id: 'keyhani-2025-veterans-heart', text: 'Older veterans with heart disease who smoked cannabis did not clearly have more heart attacks or strokes over 3.3 years. Only 2% were women, and a modest risk is still possible.' },
    ],
    lab: [],
    gaps: [
      { text: 'What THC does beyond the age of 65. In the earlier review only 4 trials, with 68 people, took nobody younger.', cites: ['velayudhan-2021-safety-over-50'] },
      { note: 'How frail people with several illnesses and many medicines react, and whether daily use over years leads to more falls. Our library holds no long trial on either.' },
    ],
    safety: [
      { text: 'With medicines that contain THC, older people were more often dizzy, drowsy and unsteady. With THC and CBD together they were also more often disoriented.', cites: ['velayudhan-2024-side-effects-older'] },
      { text: 'With a medicine where the dose is critical, 0.88% of older people with medical cannabis had a poisoning from a medicine, against 0.34% without cannabis.', cites: ['berete-2025-older-medicine-interactions'] },
      { text: 'Of the visits for cannabis poisoning in Ontario, 16.6% were of people who had also been drinking.', cites: ['stall-2024-older-poisonings-edibles'] },
    ],
    next: ['dementia', 'other-medicines', 'driving'],
  },
  {
    slug: 'too-much',
    name: 'taking too much',
    urgent: 'If someone cannot be woken, has chest pain or trouble breathing, has a seizure, or may harm themselves or others, call your local emergency number right away. For any other worry about too much cannabis, call a poison centre or a doctor.',
    harmsFirst: true,
    answer: [
      { text: 'Too much THC at once can bring fear, agitation, a racing heart, vomiting and drowsiness, and some people see or hear things that are not there. Most of it passes, but not for everyone: of those who needed emergency treatment for hallucinations or paranoia, 21% had symptoms for longer than 4 weeks.', cites: ['miro-2026-emergency-europe', 'spindle-2021-eaten-vaped-thc', 'schoeler-2022-psychotic-emergency'] },
      { text: 'THC that is eaten comes on later than THC that is inhaled. In one trial the blood level was highest 2 hours after eating, and right after inhaling. Edibles lead to more emergency visits than their share of sales would suggest.', cites: ['spindle-2021-eaten-vaped-thc', 'monte-2019-edibles-emergency'] },
    ],
    people: [
      { id: 'spindle-2021-eaten-vaped-thc', text: 'Eaten THC was felt from hour 1 to hour 6, inhaled THC at once and until hour 5. High amounts of either brought a racing heart and nervousness. It was a small trial in a laboratory, and it does not show what higher amounts do.' },
      { id: 'zamarripa-2026-edibles-alcohol', text: 'After a brownie with THC, driving was worst 3.5 hours later and back to normal by 7.5 hours. Together with alcohol it was worse. A simulator is not a road.' },
      { id: 'spindle-2018-vapour-smoke', text: 'Some effects of inhaled THC lasted up to 6 hours. Two people vomited and one had hallucinations, in a trial of only 17 people.' },
      { id: 'monte-2019-edibles-emergency', text: 'Visits after edibles were more often for sudden mental symptoms (18.0% against 10.9%) and heart symptoms (8.0% against 3.1%) than visits after inhaling. Most visits still came after inhaling. How much people had used was hardly ever known.' },
      { id: 'miro-2026-emergency-europe', text: 'At 40 emergency departments the most common signs were anxiety (35%), agitation (22%) and being drowsy or in a coma (21%). 13% had to stay in hospital and 0.1% died. It shows only people who went to hospital.' },
      { id: 'stall-2024-older-poisonings-edibles', text: 'Emergency visits for cannabis poisoning rose to 3.08 times the earlier rate once edibles were legal. The study cannot prove that edibles were the reason.' },
      { id: 'choi-2021-poison-centers-older', text: 'Cases reported to poison centers rose from 61 in 2009 to 1,074 in 2019. They include synthetic cannabinoids, and only what someone reported.' },
      { id: 'schoeler-2024-psychosis-like-symptoms', text: 'In experiments 25% had psychosis-like symptoms with THC and 11% with placebo. About one in 200 had a full episode. More THC and a mental illness went with more symptoms. The studies differ widely.' },
      { id: 'schoeler-2022-psychotic-emergency', text: '0.47% had once needed emergency treatment for hallucinations or paranoia. Of them, 56% felt normal again within a day. People chose to answer and told it from memory.' },
      { id: 'hindley-2020-thc-symptoms', text: 'One dose of THC caused passing psychosis-like symptoms, with a large effect. Most studies put THC into a vein, which acts more strongly than inhaling.' },
      { id: 'mittleman-2001-heart-attack-trigger', text: 'In the hour after smoking cannabis the risk of a heart attack was 4.8 times as high as at other times. That rests on 9 people, and the authors call it a rare trigger.' },
      { id: 'rock-2022-deaths-england', text: 'Poisoning by cannabis itself was the only cause in one of 3,455 deaths. In 96% there were other drugs as well. Of those with cannabis alone, 62% had died of an injury. Not every death is tested or reported.' },
      { id: 'myran-2025-hospital-care-deaths', text: 'People who had come to hospital because of problem cannabis use were 2.79 times as likely to die in the following years, and the gap was widest for suicide. This is about the years after, and cannot show that cannabis was the cause.' },
      { id: 'bidwell-2020-concentrates', text: 'Concentrates led to more THC in the blood, 0.32 against 0.14 micrograms per mL. Memory and balance got worse with both, by about as much. All were used to what they used, so it says nothing about newcomers.' },
      { id: 'rittiphairoj-2025-strong-products', text: '70% of the studies outside medicine found worse results for psychosis, and 53% for anxiety. Nearly all studies had weaknesses, and ordinary flower counts as strong here too.' },
      { id: 'gorbenko-2025-selonabant-thc', text: 'A drug that blocks THC made people feel at least 80.4% less high when 21 mg of THC was swallowed with it. Nobody was unwell beforehand, so it does not show help in an emergency. The maker paid for the trial.' },
      { id: 'crippa-2012-acute-effects-medicines', text: 'This older review found that the evidence on medicines was scarce. It found no study on panic attacks from cannabis.' },
      { id: 'ruberto-2021-haloperidol-vomiting', text: 'In people with vomiting from regular use, haloperidol eased pain and nausea more than a common medicine against vomiting. It was a trial of 30 people, without placebo, on one result of long use and not on a single large amount.' },
      { id: 'spindle-2024-limonene-thc', text: 'Limonene, a terpene, softened anxious feelings from THC at 15 mg, in 12 people. At 1 or 5 mg it made no significant difference. The authors say that such an amount is unlikely in ordinary flower.' },
    ],
    lab: [
      { id: 'giordano-2025-label-accuracy', text: 'The label can be wrong. Of flower sold in Colorado, 12.9% had clearly more THC than the label said and 30.3% clearly less. Concentrates were closer to the label. Edibles were not tested.' },
    ],
    gaps: [
      { note: 'How much is too much for one person. It depends on the person, the product and the day, and none of our papers names an amount without risk.' },
      { note: 'What helps someone who is already unwell from too much THC. Our library holds no trial that tested this in an emergency department, and none on panic from cannabis.' },
    ],
    safety: [
      { text: '1% of people who came to European emergency departments after cannabis alone needed intensive care, and 0.1% died.', cites: ['miro-2026-emergency-europe'] },
      { text: 'People who had ever had a psychosis needed emergency treatment for hallucinations or paranoia 14.01 times as often as others.', cites: ['schoeler-2022-psychotic-emergency'] },
      { text: 'With alcohol as well, 25 mg of THC in a brownie made driving in a simulator worse than alcohol alone at the legal limit in most US states.', cites: ['zamarripa-2026-edibles-alcohol'] },
      { text: 'Most driving skills came back within about 5 hours of inhaling THC in a model, but effects may last longer when THC is swallowed.', cites: ['mccartney-2021-impairment'] },
    ],
    next: ['children-at-home', 'psychosis', 'heart'],
  },
  {
    slug: 'vaping',
    name: 'vaping, smoke and impurities',
    harmsFirst: true,
    answer: [
      { text: 'Vapour from dried cannabis leaves less carbon monoxide in the breath than smoke. But young adults who often vape cannabis report more cough and wheezing, and the same amount of THC can feel stronger as vapour.', cites: ['abrams-2007-vapour-smoke', 'braymiller-2020-vaping-symptoms', 'spindle-2018-vapour-smoke'] },
      { text: 'Most patients in the outbreak of lung injury in 2019 had used THC vapes, mostly from friends, dealers and other informal sources, and nearly all who were tested had an added oil in their lungs. Legal products are not always clean either: in California 9.2% of extracts failed the limits.', cites: ['ellington-2020-evali-sources', 'blount-2020-evali-vitamin-e', 'jameson-2022-contaminants'] },
    ],
    people: [
      { id: 'ellington-2020-evali-sources', text: 'Of the patients in the 2019 outbreak who said what they had vaped, 82% named a THC product, and 78% of those who told where the THC came from had only informal sources. 13% named nicotine alone. People may not have told everything.' },
      { id: 'blount-2020-evali-vitamin-e', text: 'Fluid from the lungs of 51 patients nearly always held vitamin E acetate, an oil. None of 99 healthy people had it, but only 18 of them vaped, so they are a weak comparison.' },
      { id: 'braymiller-2020-vaping-symptoms', text: 'Young adults who vaped cannabis on 3 or more days a month had about twice the odds of lasting cough or phlegm (2.19) and of wheezing (2.27), also after correction for smoking. They were asked once, so nobody knows which came first.' },
      { id: 'spindle-2018-vapour-smoke', text: 'With 10 mg of THC, people who rarely use cannabis rated the effect at 69.5 of 100 after vapour and 45.7 after smoke. At 25 mg the gap could be chance. It was a trial of 17 people with a fixed amount.' },
      { id: 'abrams-2007-vapour-smoke', text: 'Here smoke and vapour gave about the same THC in the blood, and vapour less carbon monoxide in the breath. The 18 people inhaled dried cannabis, not oil from a cartridge.' },
      { id: 'herrmann-2015-secondhand-smoke', text: 'Non-smokers who sat for an hour in a sealed room full of cannabis smoke had THC in the blood and felt tired. With ventilation there was hardly any of that. Only 6 people sat in each setting, and harm to health was not tested.' },
      { id: 'benedict-2020-fungal-infections', text: 'Fungal infections were rare, 0.08% against 0.03%, but the odds were 3.5 times as high in people whose records mention cannabis. Nobody tested the cannabis, and these people were sicker to begin with.' },
      { id: 'mcgraw-2023-metals-blood', text: 'People who used cannabis but not tobacco had more cadmium and lead in the blood once age was allowed for. Tobacco smokers had far more cadmium. The survey did not ask whether people smoked, vaped or ate cannabis.' },
    ],
    lab: [
      { id: 'jameson-2022-contaminants', text: 'Of legal products tested in California, 2.3% of flowers and 9.2% of extracts failed the limits. Insecticides and fungicides came first. Products from illegal sources were not tested.' },
      { id: 'meehan-atrash-2021-myrcene-vape', text: 'Myrcene, a terpene, made dabs release more harmful gases. In a vape cartridge a share of 14% went with less methacrolein, a lung irritant. More power meant more of it. A machine took the puffs.' },
      { id: 'meehan-atrash-2017-dabbing', text: 'Pure terpenes heated as in dabbing gave off methacrolein, and benzene at the hottest setting. These were terpenes alone, not a real extract.' },
      { id: 'meehan-atrash-2019-aerosol', text: 'Terpenes added to THC raised the harmful gases from a dab. The modelled risk was still far lower than for smoking, but the smoke values came from older papers and particles were not counted.' },
      { id: 'woo-2024-terpene-vape-aging', text: 'Vapour that stood for an hour in air with ozone became more reactive, and with terpenes more harmful peroxides formed. The vapour came from a machine, and its effect was tested in cells only.' },
    ],
    gaps: [
      { note: 'Whether people who change from smoke to vapour stay healthier. Our library holds no study that followed them for years.' },
      { note: 'What breathing in heated pesticides, metals from a cartridge or terpenes does to people over time. Our library holds only measurements of products, gases and blood.' },
    ],
    safety: [
      { text: 'In the outbreak of 2019, 57 of 2,355 patients with a known outcome died.', cites: ['ellington-2020-evali-sources'] },
      { text: 'Mould infections such as aspergillosis were noted more often with cannabis use (4.6 times the odds). 17 of the 40 infected cannabis users had weak immunity.', cites: ['benedict-2020-fungal-infections'] },
      { text: 'In a trial with 17 people who rarely use cannabis, two vomited and one had hallucinations.', cites: ['spindle-2018-vapour-smoke'] },
      { text: 'CBD products can hold impurities too. Of 202 sold in the US, heavy metals were found in 44 and pesticides in 30.', cites: ['gidal-2024-cbd-labels'] },
    ],
    next: ['lungs', 'cancer', 'children-at-home'],
  },
  {
    slug: 'tobacco',
    name: 'tobacco',
    harmsFirst: true,
    answer: [
      { text: 'People who use both had lower odds of quitting tobacco in a review of 18 studies, but single studies disagree. None of them can show that cannabis is the reason.', cites: ['costa-2027-quitting-tobacco-review', 'mcclure-2026-quitting-with-cannabis', 'westmaas-2021-cannabis-quitting', 'gilman-2025-cannabis-quitting-vapes'] },
      { text: 'Cannabis smoke holds many of the same harmful substances as tobacco smoke. People who smoke both had about as many toxins in the body as cigarette smokers. CBD against smoking has only been tested in small, short trials.', cites: ['graves-2020-smoke-compared', 'meier-2022-toxins-both', 'morgan-2013-cbd-inhaler-smokers', 'hindocha-2018-cbd-withdrawal'] },
    ],
    people: [
      { id: 'costa-2027-quitting-tobacco-review', text: 'Those who also used cannabis had 25% lower odds of quitting tobacco. The studies only observed people, and their results differ a lot.' },
      { id: 'mcclure-2026-quitting-with-cannabis', text: 'With the same help, 33% of those who used cannabis quit, and 59% of those who did not. The groups may differ in other ways, and cannabis users dropped out more often.' },
      { id: 'westmaas-2021-cannabis-quitting', text: 'No clear difference here: 36.2% of those who had never smoked cannabis had quit cigarettes, and 33.6% of those who had smoked it recently. Most were women, and most were White.' },
      { id: 'gilman-2025-cannabis-quitting-vapes', text: 'How often people used cannabis made no clear difference to stopping nicotine vapes. The range is wide, and it is not about cigarettes.' },
      { id: 'morgan-2013-cbd-inhaler-smokers', text: 'With a CBD inhaler people smoked about 40% fewer cigarettes in one week, and with placebo no fewer. There were 12 people in each group, and nobody is reported to have quit.' },
      { id: 'hindocha-2018-cbd-withdrawal', text: 'One dose of CBD made pictures of cigarettes less attractive, but did not ease craving or withdrawal. Whether anyone smoked less was not measured.' },
      { id: 'hindocha-2017-joint-with-tobacco', text: 'Tobacco in the joint did not change how stoned or dizzy people felt. The heart beat faster with cannabis and also with tobacco. It was about the minutes after smoking only.' },
      { id: 'hindocha-2016-joints-countries', text: '65.6% usually used cannabis together with tobacco: 77.2% to 90.9% in European countries, but 4.4% in the US. Those who did not mix them more often planned to seek help with tobacco. People chose to answer.' },
      { id: 'schoeler-2022-psychotic-emergency', text: 'People who mixed cannabis with tobacco needed emergency treatment for hallucinations or paranoia 2.15 times as often in the past year. This was not corrected for other differences, so tobacco may not be the reason.' },
      { id: 'meier-2022-toxins-both', text: 'Those who smoked both had about as many toxins in breath and urine as those who smoked only cigarettes. Those who smoked only cannabis had fewer. The groups were small.' },
      { id: 'mcgraw-2023-metals-blood', text: 'People who used cannabis but not tobacco had more cadmium and lead in the blood once age was allowed for. People who smoked only tobacco had far more cadmium.' },
      { id: 'rubenstein-2024-both-us-trend', text: 'The share who used both rose from 4.39% in 2002 to 6.20% in 2019. Among people aged 18 to 25 it fell after 2014. Vaping nicotine was not counted.' },
      { id: 'yimer-2024-which-comes-first', text: 'Young people who used nicotine had 2.59 times the odds of starting cannabis later. The other way round, the link was not clear for young people alone. Something else may lie behind both.' },
      { id: 'najman-2023-lungs-both', text: 'Cigarettes went with less airflow in the lungs. Using cannabis as well did not clearly add to that. At this age, harm that comes later cannot be seen yet.' },
      { id: 'pletcher-2012-lung-function', text: 'Tobacco went with steadily worse lung function. Cannabis did not at low use, and above 20 times a month lung function went down. Few people smoked that much.' },
      { id: 'hancox-2022-lung-function', text: 'With tobacco allowed for, more cannabis over the years went with overfilled lungs and poorer transfer of gas into the blood. The pattern was not the one seen with tobacco.' },
      { id: 'stefani-2020-collapsed-lung', text: 'Severe air blisters were seen in 90% of those who smoked cannabis and 35% of those who smoked only tobacco. Of the 39 cannabis smokers, 37 also smoked tobacco, so this is mostly about both together.' },
      { id: 'rustagi-2026-asthma-copd', text: 'Among people who had never smoked tobacco, asthma still went with daily cannabis use (1.51 times the odds). For the lung disease COPD the link was not clear there.' },
      { id: 'zhang-2015-cannabis-lung-cancer', text: 'With tobacco allowed for, people who smoked cannabis habitually had no clearly higher odds of lung cancer (0.96). Few had smoked a lot of it, so harm from heavy use cannot be ruled out.' },
    ],
    lab: [
      { id: 'graves-2020-smoke-compared', text: 'A joint gave 3.4 times as much particle mass as a cigarette, and 69 substances known to harm health were in both kinds of smoke. A machine did the smoking, and only the cigarettes had a filter.' },
    ],
    gaps: [
      { note: 'Whether mixing tobacco into a joint makes people dependent on nicotine. Our library holds no study that followed people for it.' },
      { note: 'Whether CBD helps anyone to quit for good, and whether THC does. We hold no long trial of CBD and no trial of THC against smoking.' },
    ],
    safety: [
      { text: 'The heart beat 22.71 times a minute faster after cannabis and 6.88 faster after tobacco, each compared with its placebo.', cites: ['hindocha-2017-joint-with-tobacco'] },
      { text: 'Drugs that block the cannabinoid receptor CB1 were meant to help against smoking. They failed in people because of psychiatric side effects.', cites: ['costa-2027-quitting-tobacco-review'] },
      { text: 'Smoking only cannabis is not free of toxins: for phenanthrene tetraol, a marker of smoke, it did not differ from cigarettes.', cites: ['meier-2022-toxins-both'] },
    ],
    next: ['lungs', 'vaping', 'dependence'],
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
    slug: 'mouth',
    name: 'teeth and gums',
    harmsFirst: true,
    answer: [
      { text: 'People who use cannabis often have gum disease, a dry mouth and lost teeth somewhat more often than others. Tobacco, income and dental care may explain part of that, and a study of genes did not find that cannabis causes gum disease.', cites: ['chisini-2019-gum-disease-review', 'thomson-2008-gum-disease-dunedin', 'chaffee-2023-dry-mouth-teenagers', 'merrill-2026-tooth-loss', 'baumeister-2022-genes-gum-disease'] },
      { text: 'CBD did better than placebo in three short trials, for toothache, inflamed gums and small mouth ulcers. Each had 90 people or fewer, and none lasted longer than 56 days.', cites: ['chrepa-2024-cbd-toothache', 'jirasek-2024-cbd-gum-gel', 'umpreecha-2023-cbd-mouth-ulcers'] },
    ],
    people: [
      { id: 'chisini-2019-gum-disease-review', text: 'In 4 pooled studies, gum disease was 1.12 times as common in people who used cannabis. That is a small difference, and no proof of a cause.' },
      { id: 'thomson-2008-gum-disease-dunedin', text: 'New Zealanders who smoked the most cannabis had 2.2 times the risk of new loss of the tissue that holds the teeth, even with tobacco counted in. Other habits may still play a part.' },
      { id: 'baumeister-2022-genes-gum-disease', text: 'People born with a higher tendency to use cannabis did not have more gum disease. This speaks against cannabis as a cause, but only a few gene variants were used.' },
      { id: 'samman-2024-tooth-decay', text: 'US adults who smoked cannabis had 9.87 decayed, missing or filled teeth, and those who never had 8.72. With age, income, sugar and tobacco counted in, the gap was 0.31 and may be chance.' },
      { id: 'merrill-2026-tooth-loss', text: 'US adults who used cannabis on 20 to 30 days a month had 1.45 times the odds of having lost 6 or more teeth, but not all. Income, diet, brushing and dental care were not counted in.' },
      { id: 'chaffee-2023-dry-mouth-teenagers', text: '19% of teenagers who used cannabis on 6 or more days a month often or always had a dry mouth, against 4% of those who did not use it. Saliva was not measured.' },
      { id: 'gallagher-2024-head-neck-cancer', text: 'People with a diagnosed cannabis problem later got cancer of the mouth 2.51 times as often as matched people, and cancer of the middle throat 4.90 times as often. Smoking tobacco may explain much of it.' },
      { id: 'jan-2026-mouth-cancer-review', text: 'This review found lower odds of mouth cancer in people who used cannabis, but the authors do not trust that result. They rate the evidence as very uncertain.' },
      { id: 'ghasemiesfe-2019-cannabis-cancer', text: 'An earlier review found no clear link with cancers of the head and neck (1.26) or of the mouth (1.22). Few people in it smoked cannabis without tobacco.' },
      { id: 'moran-2022-dental-numbing', text: 'A dental injection worked in 15 of 17 people who did not use cannabis and in 11 of 18 who used it regularly. With so few people, that may be chance.' },
      { id: 'chrepa-2024-cbd-toothache', text: '3 hours after one dose, toothache had gone from 63 to 21 or from 69 to 20 on a scale of 0 to 100 with CBD, and from 63 to 48 with placebo. CBD was not compared with a usual painkiller.' },
      { id: 'jirasek-2024-cbd-gum-gel', text: 'In 90 people with gum disease, gums were less inflamed and bled less after 56 days with a CBD gel and toothpaste than with the same products without CBD. The summary does not say by how much.' },
      { id: 'umpreecha-2023-cbd-mouth-ulcers', text: 'Small mouth ulcers shrank faster with a CBD paste than with a plain one, but pain was clearly lower on only one day. Such ulcers go away by themselves.' },
      { id: 'amora-silva-2019-bisabolol-mouthwash', text: 'After mouth surgery, adding the terpene bisabolol to an antiseptic mouthwash brought nothing extra in 30 people. It is not about cannabis.' },
      { id: 'xie-2010-limonene-toothpaste', text: 'Limonene in a whitening toothpaste helped against smoking stains on teeth, but not against tea stains. That is about looks, not about healthy teeth or gums.' },
      { id: 'czakert-2024-citrus-pine', text: 'Orange oil or pine oil in the air of dental practices did not clearly calm 486 patients.' },
    ],
    lab: [],
    gaps: [
      { note: 'Whether vaping or eating cannabis is easier on teeth and gums than smoking it. Our library holds no study that settles this.' },
      { text: 'Whether CBD helps teeth and gums in the long run. The longest of the three trials lasted 56 days, and it does not report on the tissue that holds the teeth.', cites: ['jirasek-2024-cbd-gum-gel', 'chrepa-2024-cbd-toothache', 'umpreecha-2023-cbd-mouth-ulcers'] },
    ],
    safety: [
      { text: 'Of 41 people with toothache who got one dose of CBD, 9 felt sedated and 5 had diarrhoea. None did on placebo.', cites: ['chrepa-2024-cbd-toothache'] },
      { text: 'Cannabis medicines also dry the mouth: in trials for chronic pain, a dry mouth was 6 to 10 points more common than with placebo.', cites: ['aminilari-2022-sleep'] },
      { text: 'For sedation during an endoscopy, patients who use cannabis needed 53.02 mg more of the anaesthetic propofol. That was not a study of dental care.', cites: ['baker-2025-propofol-review'] },
    ],
    next: ['cancer', 'surgery', 'pain'],
  },
  {
    slug: 'pets',
    name: 'dogs and cats',
    patients: 'dogs and cats',
    urgent: 'If your dog or cat has eaten cannabis, call a vet or an animal poison line right away.',
    harmsFirst: true,
    answer: [
      { text: 'Cannabis with THC poisons dogs and cats. Most animals that vets saw recovered, but some deaths were reported, often with another possible cause.', cites: ['amissah-2022-pets-vet-survey', 'binagia-2024-dogs-thc-poisoning', 'janczyk-2004-dogs-marijuana', 'meola-2012-dogs-colorado'] },
      { text: 'CBD has been tested in small trials. In dogs the results for pain, itching, seizures and stress are mixed, and raised liver values are common. In cats there is very little research.', cites: ['patikorn-2023-dogs-joint-pain-review', 'rozental-2023-dogs-epilepsy-cbd', 'loewinger-2022-dogs-itch-cbd', 'talsma-2024-dogs-mobility-cbd', 'corsato-alvarenga-2024-dogs-long-term-cbd', 'flint-2024-dogs-car-stress-cbd', 'mulder-2025-cats-joint-pain-cbd', 'weller-2024-cats-carrier-cbd'] },
    ],
    people: [],
    lab: [
      { id: 'amissah-2022-pets-vet-survey', text: 'In a survey of 251 vets, leaking urine, confusion and unsteady walking were the signs named most, mainly in dogs. 211 of 221 vets reported no deaths, and 10 reported 16. Cannabis was not proven to be the cause.' },
      { id: 'binagia-2024-dogs-thc-poisoning', text: 'Of 223 poisoned dogs, 88.3% walked unsteadily and 45.7% leaked urine. All survived. These were only dogs that were brought to a vet.' },
      { id: 'janczyk-2004-dogs-marijuana', text: 'In 213 dogs that fell ill after eating cannabis, most signs began within 1 to 3 hours and lasted up to 96 hours. Every dog that was followed up recovered. The cases are old.' },
      { id: 'meola-2012-dogs-colorado', text: 'Two animal hospitals in Colorado saw 125 dogs. Cases rose 4-fold in about five years, and two dogs died after eating baked goods made with cannabis butter.' },
      { id: 'patikorn-2023-dogs-joint-pain-review', text: 'A review of CBD oil in dogs with worn joints. Pain was 0.60 points lower out of 10, which may be chance. The authors rate the certainty as very low.' },
      { id: 'talsma-2024-dogs-mobility-cbd', text: '42 dogs with trouble moving got CBD oil and placebo in random order. Owners and vets saw slightly less pain with CBD. Sensors for walking and activity showed no difference.' },
      { id: 'rozental-2023-dogs-epilepsy-cbd', text: '51 dogs with epilepsy got CBD oil and placebo on top of their medicines. Days with seizures fell by 24.1% with CBD on the higher amount. The number of dogs that got much better did not differ.' },
      { id: 'loewinger-2022-dogs-itch-cbd', text: '32 dogs with an itchy skin allergy got an oil with CBD and CBDA or placebo. Owners saw less itching, but the skin did not look better. Some of the dogs were calmer or listless, which can look like less itching.' },
      { id: 'flint-2024-dogs-car-stress-cbd', text: '19 dogs had four car rides. A stress hormone rose less with daily CBD on the first three rides, but not on the fourth. The other signs went both ways.' },
      { id: 'morris-2020-dogs-noise-cbd', text: '16 dogs that react to noise heard a recording of fireworks. CBD did not calm them more than a snack without it. The recording may not have been frightening enough to test this.' },
      { id: 'corsato-alvarenga-2024-dogs-long-term-cbd', text: '18 healthy dogs got CBD or placebo for 36 weeks. A liver value rose well above normal with CBD and not with placebo. The other blood values stayed normal.' },
      { id: 'mulder-2025-cats-joint-pain-cbd', text: '26 cats with painful joints got a CBD paste and a placebo paste. Pain scores were lower with CBD, but only 14 cats finished, and 7 left after vomiting or diarrhoea.' },
      { id: 'weller-2024-cats-carrier-cbd', text: '40 healthy cats rode in a carrier and met a stranger. One dose of CBD did not lower their stress more than placebo.' },
    ],
    gaps: [
      { text: 'What months or years of CBD do to the liver of a dog or cat. The longest trial here ran for 36 weeks, in 18 healthy dogs.', cites: ['corsato-alvarenga-2024-dogs-long-term-cbd'] },
      { note: 'Whether THC helps any illness in dogs or cats, and how many animals that eat cannabis never reach a vet. Our library holds no study that answers either.' },
    ],
    safety: [
      { text: 'A poisoning is easy to miss: 68% of owners denied that their dog could have got at cannabis.', cites: ['binagia-2024-dogs-thc-poisoning'] },
      { text: 'Edibles can hold other things that poison pets, such as chocolate. Vets named this as a possible part of some deaths.', cites: ['amissah-2022-pets-vet-survey'] },
      { text: 'A human urine test can miss the poisoning. 6 dogs known to have eaten cannabis tested negative.', cites: ['meola-2012-dogs-colorado', 'binagia-2024-dogs-thc-poisoning'] },
      { text: 'With CBD, a liver value rose to more than twice the normal limit in 24 of 30 dogs with epilepsy. Loss of appetite and vomiting were also more common than with placebo.', cites: ['rozental-2023-dogs-epilepsy-cbd'] },
      { text: 'In dogs on CBD, liver values also rose in some that got anti-inflammatory painkillers at the same time. That was 7 of the 10 dogs with raised values.', cites: ['talsma-2024-dogs-mobility-cbd'] },
    ],
    next: ['children-at-home', 'epilepsy', 'pain'],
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
      { id: 'delaporte-2026-delirium-after-surgery', text: 'Confusion after the operation came up in 19.0% of older people who use cannabis and in 11.7% of the others. Only 79 people used it, and in closer checks the gap could be chance.' },
      { id: 'runge-2025-liver-transplant', text: 'After a liver transplant, people who had used cannabis got more opioids in the first 48 hours. After that, opioids, days in hospital and deaths within 90 days did not clearly differ.' },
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
      { id: 'berete-2025-older-medicine-interactions', text: 'Older people with medical cannabis and a medicine where the dose is critical were poisoned by a medicine 2.61 times as often as others. That was rare. Bleeding with warfarin was not clearly more common.' },
    ],
    lab: [],
    gaps: [
      { text: 'How most common medicines mix with cannabis. What we hold is largely case reports.', cites: ['nachnani-2024-interactions'] },
      {
        note: 'Cannabis together with blood pressure pills, diabetes medicines, the contraceptive pill, painkillers such as ibuprofen and paracetamol, sleeping pills, cholesterol medicines, ADHD medicines, lithium, antibiotics, allergy pills or HIV medicines. Our library holds no study of any of these. That does not mean that they are safe together.',
        drawn: true,
      },
      { note: 'Whether cannabis or CBD changes how medicines for psychosis work. Trials gave CBD next to them, but none we hold measured that.' },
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
