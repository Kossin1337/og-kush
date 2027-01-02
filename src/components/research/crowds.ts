/** Who or what a study rests on, as pictures: one toy figure for every person, or the animals, the cells, the papers. */
import { type LibraryPaper, type Subject, subjectOf } from '@/lib/paperFilters'
import type { PaperResult } from '@/lib/paperResult'
import { terpeneColor } from '@/lib/terpeneColors'
import { fieldOf } from '../terpenes/ink'

/** The people behind a paper. Every number stands in our entry of it, see tests/figures.test.ts. */
export interface Crowd {
  /** Null when the summary we could read does not say. */
  n: number | null
  /** What was counted, where it was not people: "US states, not people". Then `n` is null. */
  counted?: string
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
  'morrison-2019-cbd-epilepsy-medicines': { n: 77 },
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
  'glickman-2024-bowel-disease-outcomes': { n: null },
  'mbachi-2019-crohns-hospital': { n: 615, who: 'cannabis users' },
  'alshaarawy-2019-body-weight': { n: 33000 },
  'schmidt-2025-california-children': { n: 1695, who: 'children' },
  'di-forti-2019-psychosis': { n: 2138, marked: 901, did: 'with a first psychosis' },
  'meier-2012-iq': { n: 1037 },
  'jackson-2016-twins-iq': { n: 3066, who: 'twins' },
  'zhang-2015-cannabis-lung-cancer': { n: 5144, marked: 2159, did: 'with lung cancer' },
  'hadid-2024-immunotherapy': { n: 105 },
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
  // Added in January 2027
  'kehrl-2004-cineole-sinusitis': { n: 152 },
  'fischer-2013-cineole-bronchitis': { n: 242, who: 'adults' },
  'worth-2012-cineole-asthma': { n: 247, who: 'people with asthma' },
  'hu-2025-cineole-chronic-sinusitis': { n: 291 },
  'sai-chandar-2021-eucalyptus-seizures': { n: 17, who: 'children' },
  'xu-2021-borneol-stroke': { n: 1165 },
  'tariq-2026-borneol-stroke-review': { n: 4197, who: 'people in eight trials' },
  'romics-2011-terpenes-stone-fragments': { n: 222 },
  'djaladat-2009-terpenes-stone-fragments': { n: 100 },
  'baleka-mutombo-2019-terpene-spray-cervix': { n: 327, who: 'women' },
  'murina-2025-cbd-myrcene-gel': { n: 40, who: 'women' },
  'jacob-2011-bisabolol-allergy-children': { n: 7, marked: 4, who: 'children', did: 'reacted' },
  'xiao-2025-pinene-blood-liver': { n: 953 },
  'kasper-2025-silexan-depression': { n: 498, who: 'adults' },
  'seifritz-2021-silexan-abuse': { n: 40 },
  'moller-2021-silexan-driving': { n: 75, who: 'volunteers' },
  'shen-2026-lavender-sleep-meta': { n: 628, who: 'adults in 11 trials' },
  'guo-2020-aromatherapy-surgery-meta': { n: 1717, who: 'adults in 20 trials' },
  'franco-2016-lavender-unscented': { n: 93, who: 'women' },
  'czakert-2024-citrus-pine': { n: 486, who: 'dental patients' },
  'vigushin-1998-limonene-cancer-phase1': { n: 42, marked: 1, who: 'people with advanced cancer', did: 'had a partial response' },
  'nojgaard-2005-limonene-ozone-eyes': { n: 10, who: 'men' },
  'schubert-2023-terpene-patch-tests': { n: 5511, share: { limonene: 3.1, linalool: 8.8 }, ...SKIN },
  'filipsson-1996-turpentine-inhalation': { n: 8, who: 'men' },
  'ho-2026-bcp-breath-hold': { n: 14, who: 'freedivers' },
  'you-2024-shingles-pain': { n: 58, marked: 15, did: 'smelled linalool' },
  'wachtel-2002-thc-vs-marijuana': { n: 25 },
  'pamplona-2018-cbd-extract-vs-pure': { n: 670, who: 'people in 11 studies' },
  'zajicek-2003-cams-spasticity': { n: 630 },
  'zajicek-2013-cupid-progression': { n: 493 },
  'bethoux-2024-nabiximols-muscle-tone': { n: 68 },
  'muller-vahl-2023-tics': { n: 97, who: 'adults' },
  'mosley-2023-tourette': { n: 22 },
  'schuster-2026-acute-migraine': { n: 73, who: 'adults' },
  'costa-oliveira-2026-migraine-review': { n: 1072, who: 'people in 5 trials' },
  'zhang-2021-overuse-headache': { n: 368, who: 'adults' },
  'pini-2012-nabilone-overuse-headache': { n: 30 },
  'kafil-2018-cochrane-crohns': { n: 93, who: 'people in 3 trials' },
  'kafil-2018-cochrane-colitis': { n: 92, who: 'people in 2 trials' },
  'naftali-2021-crohns-oil': { n: 56 },
  'van-orten-luiten-2022-cbd-gum-ibs': { n: 32, who: 'women' },
  'beal-1995-dronabinol-aids': { n: 139 },
  'strasser-2006-cancer-appetite': { n: 243 },
  'spanagel-2021-appetite-sleep-review': { n: 1974, who: 'people in 15 trials' },
  'jadoon-2016-type-2-diabetes': { n: 62 },
  'pletcher-2012-lung-function': { n: 5115, who: 'adults' },
  'hancox-2022-lung-function': { n: 881 },
  'rustagi-2026-asthma-copd': { n: 379049 },
  'stefani-2020-collapsed-lung': { n: 112, marked: 39, did: 'smoked cannabis' },
  'blount-2020-evali-vitamin-e': { n: 150, marked: 48, did: 'had the oil in their lungs' },
  'abrams-2007-vapour-smoke': { n: 18, who: 'adults' },
  'aran-2021-autism': { n: 150, who: 'children and young people' },
  'silva-junior-2024-autism': { n: 60, who: 'children' },
  'trauner-2026-autism-boys': { n: 39, who: 'boys' },
  'parrella-2026-autism-cbd': { n: 29, who: 'children' },
  'keating-2026-autism': { n: 54, who: 'children' },
  'jetly-2015-nabilone-nightmares': { n: 10, who: 'soldiers' },
  'aviram-2026-ptsd-review': { n: 3598, who: 'people in 26 studies' },
  'wilkinson-2015-ptsd-veterans': { n: 2276, who: 'veterans' },
  'metrik-2022-ptsd-veterans': { n: 361, who: 'veterans' },
  'bogenschutz-2026-cbd-alcohol-ptsd': { n: 57 },
  'myran-2023-edibles-children': { n: 581, who: 'children' },
  'tweet-2023-edibles-children': { n: 7043, who: 'children' },
  'richards-2017-children-ingestion': { n: 3582, who: 'children in 44 reports' },
  'cohen-2023-severe-children': { n: 138 },
  'lintzeris-2019-nabiximols-dependence': { n: 128 },
  'bahji-2020-withdrawal': { n: 23518, who: 'people in 47 studies' },
  'zamarripa-2026-edibles-alcohol': { n: 25, who: 'adults' },
  'hartman-2015-thc-blood-alcohol': { n: 32, who: 'adults' },
  'hartman-2015-cannabis-alcohol-weaving': { n: 18, who: 'adults' },
  'metrik-2026-cannabis-drinking': { n: 157, who: 'adults' },
  'subbaraman-2018-alcohol-treatment': { n: 1205 },
  'dunn-2019-cutting-down-both': { n: 198 },
  'tomida-2006-eye-pressure': { n: 6 },
  'flach-2002-thc-glaucoma-program': { n: 9 },
  'lindner-2026-dronabinol-eye-blood-flow': { n: 23 },
  'herrmann-2019-nabilone-alzheimer': { n: 39 },
  'rosenberg-2026-dronabinol-alzheimer': { n: 75 },
  'ishrat-2026-dementia-risk': { n: 64847 },
  'myran-2025-cannabis-hospital-dementia': { n: 16275 },
  'ding-2026-memory-complaints-women': { n: 15378, who: 'women' },
  'gundersen-2015-sperm-young-men': { n: 1215, who: 'men' },
  'nassan-2019-sperm-fertility-clinic': { n: 662, who: 'men' },
  'belladelli-2022-infertile-men': { n: 2074, who: 'men' },
  'thistle-2017-testosterone': { n: 1577, who: 'men' },
  'wise-2018-trying-to-conceive': { n: 4194, who: 'women' },
  'mumford-2021-trying-after-loss': { n: 1228, who: 'women' },
  'harlow-2021-fathers-miscarriage': { n: 3070 },
  'nassan-2019-fertility-treatment': { n: 421, who: 'women' },
  'duval-2025-thc-eggs': { n: 152 },
  'potnuru-2023-surgery-complications': { n: 12422 },
  'goel-2020-surgery-heart-attack': { n: 27206 },
  'zhang-2021-surgery-outcomes': { n: 1676 },
  'ratajczak-2026-anaesthetic-dose': { n: 341199 },
  'yee-2026-cancer-surgery': { n: 64 },
  'beaulieu-2006-nabilone-after-surgery': { n: 41 },
  'cooper-2017-nabiximols-adhd': { n: 30, who: 'adults' },
  'di-ciano-2024-older-drivers': { n: 31 },
  'cury-2025-low-dose-alzheimer': { n: null },
  'dubois-2015-alcohol-cannabis-crash': { n: null },
  'woelk-2010-silexan-lorazepam': { n: null },
  'kasper-2014-silexan-paroxetine': { n: 539 },
  'kasper-2016-silexan-anxiety-depression': { n: 318 },
  'kasper-2015-silexan-restlessness': { n: 170 },
  'kasper-2010-silexan-anxiety-sleep': { n: 221 },
  'seifritz-2019-silexan-sleep': { n: 212 },
  'heger-mahn-2014-silexan-pill': { n: 24, who: 'women' },
  'doroshyenko-2013-silexan-enzymes': { n: 16 },
  'heuberger-2004-linalool-skin': { n: 14 },
  'yamada-2023-bcp-smokers': { n: 19 },
  'peters-2023-cbd-cbg-soreness': { n: 40 },
  'rizzello-2018-geraniol-ibs': { n: 19 },
  'matthys-2000-terpenes-bronchitis': { n: 676 },
  'meister-1999-terpenes-chronic-bronchitis': { n: 246 },
  'michalsen-2024-cineole-cold': { n: 329 },
  'amora-silva-2019-bisabolol-mouthwash': { n: 30 },
  'solovastru-2015-bisabolol-ulcers': { n: 29 },
  'hatav-2025-pain-prediction': { n: 329 },
  'gulluni-2018-hemp-oil-brain': { n: 5 },
  'andersen-2006-bisabolol-skin': { n: null },
  'sidney-1997-cannabis-cancer': { n: 64855 },
  'lee-2018-plant-oils-period-pain': { n: null },
  'liu-2024-parkinson-cbd-thc': { n: 61, who: 'patients' },
  'kubota-2026-parkinson-pain-oil': { n: 101, who: 'patients' },
  'peball-2020-nabilone-parkinson': { n: 47, who: 'patients' },
  'longardner-2025-essential-tremor': { n: 7, who: 'men' },
  'santos-de-alencar-2021-cbd-tremor': { n: 19, who: 'patients' },
  'lopez-sendon-moreno-2016-huntington': { n: 26, who: 'patients' },
  'silkiss-2023-cbd-eyelid-spasm': { n: 12, who: 'patients' },
  'molina-2018-adhd-young-adults': { n: 805 },
  'ittiphakorn-2023-adhd-registry': { n: 68, who: 'adults' },
  'slawek-2026-opioid-prescriptions': { n: 204, who: 'adults' },
  'campbell-2018-four-years-opioids': { n: 1514, who: 'people with lasting pain' },
  'hurd-2019-cbd-heroin-craving': { n: 42 },
  'london-2025-cbd-with-buprenorphine': { n: 30, who: 'people in treatment' },
  'costa-2024-cannabis-opioid-treatment': { n: 8367, who: 'people in ten studies' },
  'gao-2022-cbd-aspartame-eczema': { n: 57, who: 'people with eczema' },
  'roongpisuthipong-2026-cbd-oil-psoriasis': { n: 28, who: 'people with psoriasis' },
  'anumas-2024-cream-dialysis-itch': { n: 60, who: 'people on dialysis' },
  'schrader-2021-epidermolysis-bullosa-survey': { n: 71, who: 'patients' },
  'maida-2021-leg-ulcers': { n: 14, who: 'patients' },
  'sack-2020-cannabis-farm-workers': { n: 31, who: 'workers' },
  'spindle-2018-vapour-smoke': { n: 17, who: 'healthy adults' },
  'herrmann-2015-secondhand-smoke': { n: 12, who: 'people who did not use cannabis' },
  'ellington-2020-evali-sources': { n: 2602, who: 'patients' },
  'benedict-2020-fungal-infections': { n: 21612775, who: 'insured people' },
  'mcgraw-2023-metals-blood': { n: 7254, who: 'adults' },
  'braymiller-2020-vaping-symptoms': { n: 2553, who: 'young adults' },
  'danielsson-2016-type-2-diabetes': { n: 17833, who: 'adults' },
  'kinney-2020-ketoacidosis': { n: 932, who: 'adults with type 1 diabetes' },
  'smith-2025-thcv-weight': { n: 44, who: 'adults' },
  'anelli-2026-cbd-endometriosis': { n: 102, who: 'women' },
  'ahmed-2026-endometriosis-registry': { n: 101, who: 'women' },
  'haramshahi-2024-lavender-menopause': { n: 72, who: 'women' },
  'marchi-2026-cbd-psychosis-meta': { n: 288, who: 'people in eight trials' },
  'di-francesco-2026-cbd-schizophrenia-meta': { n: 204, who: 'people in five trials' },
  'chesney-2025-cbd-before-cannabis': { n: 30, who: 'people with schizophrenia' },
  'schoeler-2016-continued-use-psychosis': { n: 16565, who: 'people in 24 studies' },
  'ruberto-2021-haloperidol-vomiting': { n: 30, who: 'patients' },
  'dean-2020-capsaicin-vomiting': { n: 30, who: 'patients' },
  'bachhuber-2014-medical-laws-deaths': { n: null, counted: 'US states, not people' },
  'shover-2019-laws-deaths-reversed': { n: null, counted: 'US states, not people' },
  'swartz-2025-vomiting-emergency-trend': { n: null, counted: 'Hospital visits, not people' },
  'alayash-2021-genes-weight': { n: 322154, who: 'people, by their genes' },
  'glodosky-2026-vomiting-how-common': { n: 10255, who: 'people who use cannabis' },
  'ahmed-2014-thc-tablet-older': { n: 12, who: 'older adults' },
  'nielsen-2025-older-poor-appetite': { n: 17, who: 'older patients' },
  'myran-2026-falls-after-cannabis-visit': { n: 3197822, who: 'people aged 50 or older' },
  'babu-2026-falls-blood-tests': { n: 274, who: 'people' },
  'han-2026-older-use-disorder': { n: 21189, who: 'older adults' },
  'berete-2025-older-medicine-interactions': { n: 12599, who: 'older people' },
  'sznitman-2025-thinking-over-60': { n: 67713, who: 'people aged 60 or older' },
  'delaporte-2026-delirium-after-surgery': { n: 5171, who: 'patients' },
  'di-ciano-2026-thinking-after-smoking': { n: 31, who: 'older adults' },
  'watkins-2021-cbd-healthy-liver': { n: 16, who: 'healthy adults' },
  'kaufmann-2023-cbd-users-liver': { n: 839, who: 'adults who take CBD' },
  'scarborough-2026-advanced-cancer-liver': { n: 287, who: 'people with cancer' },
  'taylor-2019-cbd-damaged-liver': { n: 30, who: 'adults' },
  'zhou-2026-metabolic-disease-uk': { n: 91002, who: 'adults' },
  'hezode-2008-hepatitis-c-fatty-liver': { n: 315, who: 'patients' },
  'brunet-2013-hiv-hepatitis-c-progression': { n: 690, who: 'patients' },
  'alvina-2026-cirrhosis-use-disorder': { n: 92336, who: 'patients' },
  'runge-2025-liver-transplant': { n: 4236, who: 'patients' },
  'fakhoury-2025-alcohol-liver-disease': { n: 66228, who: 'patients' },
  'spindle-2021-eaten-vaped-thc': { n: 20, who: 'healthy adults' },
  'gorbenko-2025-selonabant-thc': { n: 85, who: 'healthy adults' },
  'rock-2022-deaths-england': { n: 3455, who: 'people who died' },
  'myran-2025-hospital-care-deaths': { n: 527972, who: 'people' },
  'schoeler-2024-psychosis-like-symptoms': { n: 210283, who: 'people in 162 studies' },
  'schoeler-2022-psychotic-emergency': { n: 233475, who: 'people who use cannabis' },
  'bidwell-2020-concentrates': { n: 121, who: 'regular users' },
  'rittiphairoj-2025-strong-products': { n: 221097, who: 'people in 99 studies' },
  'costa-2027-quitting-tobacco-review': { n: 229034, who: 'people in 18 studies' },
  'mcclure-2026-quitting-with-cannabis': { n: 181, who: 'people who smoked' },
  'westmaas-2021-cannabis-quitting': { n: 4535, who: 'people who smoked' },
  'gilman-2025-cannabis-quitting-vapes': { n: 261, who: 'young people' },
  'morgan-2013-cbd-inhaler-smokers': { n: 24, who: 'people who smoked' },
  'hindocha-2018-cbd-withdrawal': { n: 30, who: 'people who smoked' },
  'hindocha-2017-joint-with-tobacco': { n: 24 },
  'hindocha-2016-joints-countries': { n: 33687, who: 'people who use cannabis' },
  'meier-2022-toxins-both': { n: 53, who: 'people who smoked' },
  'rubenstein-2024-both-us-trend': { n: 706891, who: 'adults' },
  'sanjuan-ortiz-2027-onset-bipolar': { n: 6960517, who: 'people in pooled studies' },
  'jefsen-2023-danish-registers': { n: 6651765, who: 'people in Denmark' },
  'denissoff-2022-finnish-cohort': { n: 6325, who: 'people' },
  'zorrilla-2015-stopping-in-mania': { n: 1922, who: 'patients' },
  'lagerberg-2021-relapse-first-year': { n: 112, who: 'patients' },
  'tyler-2015-bipolar-diary': { n: 24, who: 'people with bipolar disorder' },
  'pinto-2024-cbd-bipolar-depression': { n: 35, who: 'people with bipolar disorder' },
  'zuardi-2010-cbd-mania': { n: 2, who: 'women' },
  'bartoli-2019-suicide-attempts': { n: 6375, who: 'people with bipolar disorder' },
  'smith-2025-suicidal-thoughts': { n: 788, who: 'people with bipolar disorder' },
  'chisini-2019-gum-disease-review': { n: 13491, who: 'people in pooled studies' },
  'thomson-2008-gum-disease-dunedin': { n: 903, who: 'people' },
  'samman-2024-tooth-decay': { n: 4173, who: 'adults' },
  'merrill-2026-tooth-loss': { n: 577848, who: 'adults' },
  'chaffee-2023-dry-mouth-teenagers': { n: 976, who: 'teenagers' },
  'jan-2026-mouth-cancer-review': { n: 245594, who: 'people in pooled studies' },
  'moran-2022-dental-numbing': { n: 35, who: 'adults' },
  'chrepa-2024-cbd-toothache': { n: 61, who: 'adults with toothache' },
  'jirasek-2024-cbd-gum-gel': { n: 90, who: 'patients' },
  'umpreecha-2023-cbd-mouth-ulcers': { n: 69, who: 'people with mouth ulcers' },
  'xie-2010-limonene-toothpaste': { n: 408, who: 'people' },
  'cheung-2024-cycling-thc': { n: 14, who: 'people' },
  'ewell-2022-thc-edible-cycling': { n: 9, who: 'people' },
  'aronow-1975-angina-smoking': { n: 10, who: 'people with angina' },
  'elias-2026-daily-steps-heartbeat': { n: 108, who: 'regular users' },
  'sahinovic-2025-cbd-runners': { n: 25, who: 'runners' },
  'crossland-2022-cbd-women-athletes': { n: 24, who: 'women' },
  'stauffer-2026-cbd-muscle-injury': { n: 29, who: 'people' },
  'gillham-2026-cbd-doping-test': { n: 36, who: 'people' },
  'xue-2025-activity-meter': { n: 4666, who: 'adults' },
  'skumlien-2023-motivation': { n: 274, who: 'people' },
  'kasper-2020-rugby-cbd-survey': { n: 517, who: 'players' },
  'miranda-2026-thc-thinking': { n: null },
  'choi-2021-poison-centers-older': { n: null },
  'stall-2024-older-poisonings-edibles': { n: null },
  'han-2023-california-older-visits': { n: null },
  'monte-2019-edibles-emergency': { n: null },
  'miro-2026-emergency-europe': { n: null },
  'najman-2023-lungs-both': { n: null },
  'baumeister-2022-genes-gum-disease': { n: null },
  'gallagher-2024-head-neck-cancer': { n: null },
  'sobotka-2021-cirrhosis-hospital': { n: null },
  'wang-2026-borneol-thrombectomy': { n: 1362, who: 'patients' },
  'fu-2024-borneol-tablet-stroke': { n: 914, who: 'patients' },
  'wang-2026-cilostazol-borneol-stroke': { n: 300, who: 'patients' },
  'xu-2019-borneol-stroke-doses': { n: 385, who: 'patients' },
  'sima-2025-cineole-nasal-polyps': { n: 174, who: 'patients' },
  'kim-2014-cineole-before-injection': { n: 62, who: 'patients' },
  'pfaar-2023-plant-oil-capsules-sinus': { n: 463, who: 'patients' },
  'dreher-2025-plant-oil-capsules-covid': { n: 121, who: 'people with COVID-19' },
  'seol-2016-linalool-carpal-tunnel': { n: 37, who: 'women' },
  'moss-2012-rosemary-cineole-blood': { n: 20, who: 'healthy people' },
  'moedinger-2022-bcp-blood-levels': { n: 24, who: 'healthy people' },
  'amalraj-2020-bcp-muscle-soreness': { n: 20, who: 'men' },
  'tarumi-2020-bcp-testosterone': { n: 19, who: 'women' },
  'papada-2020-mastic-oil-blood': { n: 10, who: 'men' },
  'pei-2024-bcp-linalool-stress': { n: 48, who: 'adults' },
  'tamura-2026-limonene-memory-task': { n: 35, who: 'students' },
  'donelli-2023-forest-terpenes-anxiety': { n: 505, who: 'people' },
  'webb-1993-eucalyptus-children-queensland': { n: 41, who: 'children' },
  'flaman-2001-camphor-eucalyptus-children': { n: 251, who: 'children' },
  'krevanko-2026-cannabis-workers-air': { n: 88, who: 'workers' },
  'zamarripa-2025-delta-8-eaten': { n: 19, who: 'healthy adults' },
  'spindle-2025-delta-8-vaped': { n: 20, who: 'healthy adults' },
  'hofert-2025-hhc-dosing': { n: 6, who: 'adults' },
  'omahony-2025-hhc-psychosis-admissions': { n: 173, who: 'patients' },
  'ralston-2025-delta-8-psychosis-review': { n: 9, who: 'people in case reports' },
  'harlow-2026-delta-8-teenagers': { n: 24832, who: 'pupils' },
  'mongan-2025-hhc-ireland-survey': { n: 2314, who: 'adults' },
  'lavender-2026-cbn-insomnia': { n: 20, who: 'adults with insomnia' },
  'bonn-miller-2024-cbn-sleep': { n: 293, who: 'adults' },
  'saleska-2024-cbn-cbc-sleep': { n: 1793, who: 'adults' },
  'wolinsky-2026-cbg-doses': { n: 12, who: 'healthy adults' },
  'cuttler-2024-cbg-anxiety': { n: 34, who: 'healthy adults' },
  'emerson-2026-cbg-veterans-sleep': { n: 63, who: 'veterans' },
  'russo-2022-cbg-users-survey': { n: 127, who: 'adults' },
  'satybaldiyeva-2025-new-cannabinoids-us': { n: 1523, who: 'adults' },
  'peters-2023-thcv-doses': { n: 18, who: 'healthy adults' },
  'brodie-2021-cbdv-seizures': { n: 162, who: 'adults with epilepsy' },
  'dellepiane-2023-kidney-disease-genes': { n: 223354, who: 'adults' },
  'ishida-2017-kidney-young-adults': { n: 3765, who: 'young adults' },
  'habboushe-2014-vomiting-kidney-failure': { n: 6, who: 'patients' },
  'di-2023-kidney-stones': { n: 15993, who: 'adults' },
  'narang-2023-cbd-kidney-stone-surgery': { n: 90, who: 'patients' },
  'abo-youssef-2017-bladder-ms-review': { n: 426, who: 'people in 3 studies' },
  'kavia-2010-nabiximols-bladder-ms': { n: 135, who: 'patients' },
  'alhamad-2019-kidney-transplant': { n: 52689, who: 'people with a new kidney' },
  'so-2025-cbd-tacrolimus': { n: 12, who: 'healthy people' },
  'sonderskov-2025-thc-levels-kidney-disease': { n: 49, who: 'people' },
  'kliuk-ben-bassat-2023-dialysis-pain': { n: 15, who: 'people on dialysis' },
  'griffith-2024-covid-outcomes': { n: 72501, who: 'people with COVID-19' },
  'crippa-2022-cbd-covid-trial': { n: 91, who: 'people with COVID-19' },
  'quint-2020-hiv-pneumonia': { n: 5449, who: 'men' },
  'abrams-2003-hiv-viral-load': { n: 67, who: 'people with HIV' },
  'bahji-2022-hiv-veterans-viral-load': { n: 2515, who: 'veterans with HIV' },
  'couton-2026-hiv-cbd': { n: 80, who: 'people with HIV' },
  'gisch-2026-cbd-defence-cells': { n: 23, who: 'healthy people' },
  'kiertscher-2018-hepatitis-b-vaccine': { n: 18, who: 'people' },
  'hughes-kramer-2025-cryptococcus-cannabis': { n: 1, who: 'person' },
  'moore-2024-organ-donor-infections': { n: 658, who: 'people with a new organ' },
  'ishrat-2024-uk-biobank-brain': { n: 15896, who: 'older adults' },
  'gowin-2025-memory-task-scan': { n: 1003, who: 'adults' },
  'albaugh-2021-teen-brain-thinning': { n: 799, who: 'teenagers' },
  'pagliaccio-2015-siblings-brain': { n: 483, who: 'adults' },
  'burdinski-2024-medical-card-scans': { n: 70, who: 'adults' },
  'ertl-2024-thc-cbd-brain-networks': { n: 46, who: 'people who use cannabis' },
  'maas-2006-dexanabinol-head-injury': { n: 861, who: 'patients' },
  'miller-2024-brain-before-first-use': { n: 9804, who: 'children' },
  'lawrence-2020-concussion-recovery': { n: 307, who: 'patients' },
  'hirvonen-2012-cb1-daily-smokers': { n: 30, who: 'men' },
  'dsouza-2016-cb1-after-stopping': { n: 11, who: 'men' },
  'gorelick-2013-thc-around-the-clock': { n: 13, who: 'men' },
  'brooks-russell-2021-daily-occasional-driving': { n: 85, who: 'adults' },
  'budney-2003-withdrawal-days': { n: 18, who: 'heavy users' },
  'coughlin-2021-withdrawal-two-years': { n: 527, who: 'adults' },
  'baumer-2023-teen-sleep-after-stopping': { n: 116, who: 'teenagers' },
  'cooke-2021-teen-mood-after-stopping': { n: 179, who: 'young people' },
  'schuster-2025-teen-thinking-after-stopping': { n: 120, who: 'teenagers' },
  'hancox-2015-quitting-and-cough': { n: 1037, who: 'people' },
  'mcclure-2024-cutting-down': { n: 920, who: 'people in 7 trials' },
  'ansell-2023-tolerance-breaks': { n: 170, who: 'adults' },
  'notcutt-2012-spray-after-years': { n: 36, who: 'patients' },
  'taylor-2020-stopping-cbd': { n: 30, who: 'healthy people' },
  'botvid-2026-linalool-skin-repeat-test': { n: 12, marked: 4, who: 'people with the allergy', did: 'got a rash' },
  'sukakul-2026-oxidized-terpenes-asia-europe': { n: 1904, share: { limonene: 8.9, linalool: 8.1 }, ...SKIN },
  'tibballs-1995-eucalyptus-children': { n: 109, share: 28, who: 'children', did: 'were drowsy or unconscious' },
  'panda-2021-eucalyptus-seizure-review': { n: 110, marked: 49, who: 'reported cases', did: 'were children' },
  'elder-2026-thc-terpenes-review': { n: null },
  'weigel-2026-hemp-thc-children': { n: null },
  'burgess-2024-delta-8-poison-centers': { n: null },
  'cecrle-2025-hhc-poisonings': { n: null },
  'kolobaric-2024-cbn-melatonin': { n: 1020, who: 'adults' },
  'haghdoost-2026-cbn-high-review': { n: null },
  'rein-2024-kidneys-after-hospital': { n: null },
  'grutman-2025-teenagers-urinary': { n: null },
  'french-2019-tuberculosis-review': { n: null },
  'igwe-2024-covid-hospital-deaths': { n: null },
  'baldwin-1997-lung-defence-cells': { n: null },
  'sawyer-2026-brain-volume-review': { n: null },
  'xu-2023-brain-chemistry-review': { n: null },
  'colizzi-2018-tolerance-review': { n: null },
}

const numbers = new Intl.NumberFormat('en-GB')

/** More figures than this would be dust, so then each one stands for more people. */
const MOST = 5500
export const peoplePerFigure = (n: number): number => [1, 10, 50, 100, 1000, 10000].find((each) => n / each <= MOST)!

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
  const { n, who = 'people', marked, did, counted } = crowd
  // One figure would read as a study of one person.
  if (n === null) return { file: SUBJECT_FIGURE.reviews, caption: counted ?? 'The summary does not say how many people' }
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
    const words = `${text} ${papers.map(({ plain }) => plain).join(' ')}`
    const [dogs, cats] = [/\bdogs?\b/i.test(words), /\bcats?\b/i.test(words)]
    if (dogs || cats) return { file: dogs && cats ? 'dog-cat' : dogs ? 'dog' : 'cat', caption: dogs && cats ? 'Dogs and cats' : dogs ? 'Dogs' : 'Cats' }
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
