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
  'hadid-2024-immunotherapy': { count: 106, of: 'people' },
  'han-2024-cbd-anxiety': { count: 316, of: 'people' },
  'hindley-2020-thc-symptoms': { count: 331, of: 'people' },
  'hoferl-2006-linalool-stress': { count: 24, of: 'people' },
  'jackson-2016-twins-iq': { count: 3066, of: 'people' },
  'jadoon-2017-cbd-blood-pressure': { count: 9, of: 'people' },
  'jeffers-2024-heart-survey': { count: 434104, of: 'people' },
  'johnson-2023-myrcene-driving': { count: 10, of: 'people' },
  'juergens-2003-cineole-asthma': { count: 32, of: 'people' },
  'karimi-2026-cannabis-lung-cancer': { count: 6, of: 'studies' },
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
}

/**
 * How many of the people a topic page draws got placebo, or no cannabis. They become thin outlines. Null: a comparison
 * group of a size we could not find out, so nobody may look treated. Trials in which everyone took everything in turn have
 * none. Every number stands in the paper's entry, where needed as the rest: 106 people, of whom 28 used cannabis.
 */
export const UNTREATED: Record<string, { count: number; rest?: number } | null> = {
  'shim-2019-bcp-hpylori': { count: 33 },
  'twelves-2021-nabiximols-glioblastoma': { count: 9 },
  'hadid-2024-immunotherapy': { count: 78, rest: 28 },
  'coschi-2025-immunotherapy': { count: 619, rest: 65 },
  'bonn-miller-2021-ptsd': null,
  'donelli-2019-lavender-meta': null,
  'filippini-2022-cochrane-ms': null,
  'han-2024-cbd-anxiety': null,
  'wang-2017-borneol-analgesia': null,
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
      { text: 'CBD alone did no better than placebo for insomnia in a small trial.', cites: ['narayan-2024-cbd-insomnia'] },
    ],
    people: [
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
        text: 'The review is highly certain that cannabis-based medicines can reduce chronic pain, but they also raise psychological distress.',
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
    ],
    lab: [
      {
        id: 'schwarz-2024-terpenes-pain',
        text: 'Injected terpenes eased nerve pain in mice for a while, and only geraniol clearly beat a dummy injection over the whole test. Repeated daily, the relief was gone by day 4.',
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
    ],
    gaps: [
      { note: 'Whether any terpene in cannabis eases pain when a person inhales it.' },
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
    next: ['sleep', 'inflammation', 'other-medicines'],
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
    ],
    lab: [
      { id: 'myrcene-1991-neurobehavioral', text: 'Myrcene by mouth changed no anxiety-related behaviour in rats and mice.' },
      { id: 'do-vale-2002-myrcene', text: 'Neither myrcene nor limonene calmed mice. Higher doses looked slightly anxiogenic.' },
      { id: 'harada-2018-linalool-odor', text: 'The smell of linalool calmed mice, but not mice that could not smell.' },
      { id: 'goel-2016-nerolidol', text: 'Nerolidol reduced anxiety-like behaviour in mice. How it works was not tested.' },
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
    next: ['depression', 'sleep', 'psychosis'],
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
    ],
    lab: [],
    gaps: [
      { text: 'Whether any cannabis medicine treats depression. No trial was found.', cites: ['wilson-2026-mental-health'] },
      { note: 'Whether any terpene changes mood in people with depression.' },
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
    next: ['anxiety', 'teenagers', 'psychosis'],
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
    next: ['cancer', 'pregnancy', 'other-medicines'],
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
        text: 'THC, CBD and cannabis were linked to interactions with valproate, a medicine for epilepsy, among others. We do not know how many of the people in this review took it.',
      },
      {
        id: 'vanlandingham-2020-cbd-clobazam',
        text: 'CBD raised the active substance the body makes from clobazam, an epilepsy medicine, to 2.6 times the amount. Clobazam itself hardly changed. Placebo changed neither.',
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
    lab: [{ id: 'myrcene-1991-neurobehavioral', text: 'Myrcene did not protect mice against seizures.' }],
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
    next: ['other-medicines', 'pain'],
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
      { note: 'Whether cannabis helps or harms people with dementia. Our library holds no study of it yet.' },
    ],
    safety: [
      {
        text: 'In the long study, stopping did not fully restore the scores of people who had started as teenagers.',
        cites: ['meier-2012-iq'],
      },
      { text: 'The twin study does not show that heavy teenage use is safe.', cites: ['jackson-2016-twins-iq'] },
    ],
    next: ['teenagers', 'driving', 'dependence'],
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
        text: 'Driving soon after use went with about twice the odds of a crash, a figure that other authors later corrected to about a third higher. They had found errors in this analysis.',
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
        text: 'This review of many pooled analyses rates the link with car crashes as convincing (1.27 times the odds). It says that the evidence supports avoiding cannabis before driving.',
      },
      {
        id: 'johnson-2023-myrcene-driving',
        text: 'After a capsule of myrcene alone, people made more errors when dividing their attention in a simulator. Their speed control was worse too, a borderline result. It was a pilot in men only.',
      },
    ],
    lab: [],
    gaps: [
      { text: 'How long edibles affect driving. Effects may last longer when THC is swallowed.', cites: ['mccartney-2021-impairment'] },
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
    next: ['memory', 'sleep'],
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
    next: ['other-medicines', 'dependence', 'pregnancy'],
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
    next: ['nausea', 'dependence'],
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
        text: 'This review of many pooled analyses rates the link between cannabis and psychosis as convincing (1.71). It says that the evidence supports avoiding cannabis for people prone to mental illness.',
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
    ],
    lab: [],
    gaps: [
      { note: 'Whether any terpene makes cannabis more or less habit-forming.' },
      { note: 'How dependence develops over years of medical use. The trial we hold ran for weeks.' },
    ],
    safety: [
      { text: 'The risk of dependence among young people who use cannabis weekly or daily could lie anywhere from 22% to 44%.', cites: ['leung-2020-cud'] },
    ],
    next: ['heart', 'teenagers', 'psychosis'],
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
    next: ['depression', 'psychosis', 'memory'],
  },
  {
    slug: 'inflammation',
    name: 'inflammation',
    answer: [
      { note: 'Our library holds no trial of cannabis or CBD for an inflammatory disease in people. What follows is about terpenes, plant oils and mixtures.' },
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
      { id: 'dalavaye-2024-humulene-review', text: 'A review of 340 articles found no clinical study of humulene.' },
    ],
    gaps: [
      { note: 'Whether cannabis or CBD eases an inflammatory disease in people. Trials may exist that we have not added.' },
      { note: 'Whether the amounts of terpenes in cannabis are enough to do anything to inflammation.' },
    ],
    safety: [
      {
        text: 'Oxidized limonene and linalool are themselves a cause of skin allergy: 5.0% and 5.9% of dermatology patients reacted to them.',
        cites: ['audrain-2014-oxidized-terpenes-allergy'],
      },
      { text: 'The asthma trial is no reason to change asthma medicine without a doctor.', cites: ['juergens-2003-cineole-asthma'] },
    ],
    next: ['pain', 'cancer'],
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
        text: 'Whether smoking cannabis causes cancer is open too. Two studies that followed people found about twice the risk of lung cancer, and pooled studies that looked back found no clear link. For testicular cancer, a link with long use rests on three studies.',
        cites: ['zhang-2015-cannabis-lung-cancer', 'karimi-2026-cannabis-lung-cancer', 'ghasemiesfe-2019-cannabis-cancer'],
      },
    ],
    people: [
      {
        id: 'twelves-2021-nabiximols-glioblastoma',
        text: 'With chemotherapy and a THC and CBD spray, 83% of people with a returning brain tumour were alive after a year, against 44% with placebo. Two on placebo died within the first 40 days, and the trial was far too small to settle it. Vomiting, dizziness and tiredness were common, but its abstract does not say how common.',
      },
      {
        id: 'braun-2024-asco-guideline',
        text: 'A guideline advises against cannabis or cannabinoids as a treatment for the cancer itself, outside a clinical trial. They may ease chemotherapy nausea that standard drugs do not stop. For most questions the certainty was low or very low.',
      },
      {
        id: 'hadid-2024-immunotherapy',
        text: 'In the records of one centre, people on immunotherapy who used cannabis or a THC medicine lived for a median of 6.7 months, against 17.3 for the rest. Only 28 of them used it, and people who felt worse may have been more likely to.',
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
        text: 'In three pooled studies that looked back, more than 10 years of use went with higher odds of testicular cancer (1.36). The authors call the evidence low-strength. Any use was not linked with cancers of the head, neck or mouth.',
      },
      {
        id: 'karimi-2026-cannabis-lung-cancer',
        text: 'Two studies that followed people over time found about twice the risk of lung cancer in those who smoked cannabis. They differ widely, and the true figure could be close to no difference. Four that looked back found no clear link.',
      },
      {
        id: 'miller-2013-limonene-breast',
        text: 'Limonene taken before breast surgery built up in breast tissue. There was no placebo group, and nobody measured whether anyone did better.',
      },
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
        text: 'After 12 days of CBD, healthy adults were exposed to 43% more of the antidepressant citalopram. It was a single dose, so nobody knows from this whether side effects increase. Morphine hardly changed in another 20 people.',
      },
      {
        id: 'anderson-2021-cbd-citalopram',
        text: 'Six people on citalopram or escitalopram had more of the antidepressant in their blood once CBD was added. In the lab, CBD hardly changed how sertraline, fluoxetine and mirtazapine are broken down.',
      },
      {
        id: 'vaughn-2021-antidepressants-thc',
        text: 'Computer models predict that THC and CBD raise the levels of sertraline, citalopram and escitalopram in teenagers. For sertraline that disagrees with a lab test, and nobody has measured it here. Reports of side effects link CBD together with antidepressants like citalopram to more cough, diarrhoea, dizziness and tiredness. Such reports cannot show a cause.',
      },
      {
        id: 'vanlandingham-2020-cbd-clobazam',
        text: 'CBD raised the active substance the body makes from clobazam, an epilepsy medicine, to 2.6 times the amount. Clobazam itself hardly changed. Placebo changed neither.',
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
        text: 'Liver values rose in 16 children who took CBD, and all of them also took valproate. The abstract does not say how many children took both without that.',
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
        note: 'Cannabis together with blood pressure pills, diabetes medicines, the contraceptive pill, painkillers such as ibuprofen and paracetamol, sleeping pills, cholesterol medicines, medicines for psychosis, ADHD medicines, lithium, thyroid medicines, antibiotics, allergy pills, HIV medicines or anaesthetics. Our library holds no study of any of these. That does not mean that they are safe together.',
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
    next: ['heart', 'epilepsy', 'cancer'],
  },
]

export const topicPage = (slug: string): TopicPage | undefined => TOPIC_PAGES.find((page) => page.slug === slug)
export const topicHref = (slug: string): string => `/research/about/${slug}`
export const isCited = (line: Line): line is Cited => 'text' in line

/** What our library cannot answer about a topic, as on its page. Notes about the library have no papers. */
export const cannotAnswer = (slug: string): { text: string; paperIds: string[] }[] =>
  (topicPage(slug)?.gaps ?? []).map((line) => (isCited(line) ? { text: line.text, paperIds: line.cites } : { text: line.note, paperIds: [] }))
