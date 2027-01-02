import type { PaperResult } from '@/lib/paperResult'

/**
 * The numbers behind the drawings on topic pages that have one of their own. Every number stands in the entry of the paper
 * named next to it, which tests/exhibits.test.ts checks.
 */

/* ---------- Driving: hours after use ---------- */

export interface Moment {
  /** Hours after inhaling. */
  from: number
  to?: number
  result: PaperResult
}
export const ROAD: { name: string; paperId: string; moments: Moment[] }[] = [
  {
    name: 'Simulator',
    paperId: 'marcotte-2022-driving',
    moments: [
      { from: 0.5, result: 'safety' },
      { from: 1.5, result: 'safety' },
      { from: 3.5, result: 'mixed' },
      { from: 4.5, result: 'null' },
    ],
  },
  {
    name: 'Real car',
    paperId: 'arkell-2020-driving',
    moments: [
      { from: 40 / 60, to: 100 / 60, result: 'safety' },
      { from: 4, to: 5, result: 'null' },
    ],
  },
]
/** When a model expects most skills, and almost all of them, to be back. */
export const MODEL = { paperId: 'mccartney-2021-impairment', most: 5, almostAll: 7 }

export const ROAD_TEXT: { at: number; text: string; paperId: string }[] = [
  {
    at: 0.5,
    text: 'Worse in the simulator. In a real car, people weave more from 40 to 100 minutes.',
    paperId: 'marcotte-2022-driving',
  },
  { at: 1.5, text: 'Still worse, yet 69% of those who smoked THC say they would drive.', paperId: 'marcotte-2022-driving' },
  { at: 3.5, text: 'Borderline in the simulator.', paperId: 'marcotte-2022-driving' },
  { at: 4, text: 'No clear difference in the car. That does not prove it is safe.', paperId: 'arkell-2020-driving' },
  { at: 5, text: 'The model: most skills are back, on average.', paperId: 'mccartney-2021-impairment' },
  { at: 7, text: 'The model: almost all are back. An average, not a safe limit.', paperId: 'mccartney-2021-impairment' },
]

/* ---------- Sleep: people out of a hundred, and minutes of one night. Never on the same scale. ---------- */

export const NOTICED: { paperId: string; range: number; unit: string; text: string; result: PaperResult }[] = [
  {
    paperId: 'aminilari-2022-sleep',
    range: 0,
    unit: 'more in 100 slept noticeably better',
    text: 'People with chronic pain, from cancer or another cause.',
    result: 'effect',
  },
  {
    paperId: 'aminilari-2022-sleep',
    range: 1,
    unit: 'more in 100 had noticeably less disturbed sleep',
    text: 'Only people whose chronic pain was not from cancer. In cancer pain this gain was very small.',
    result: 'effect',
  },
  {
    paperId: 'aminilari-2022-sleep',
    range: 2,
    unit: 'more in 100 felt dizzy',
    text: 'In trials of 3 months or longer.',
    result: 'safety',
  },
]
export const MINUTES = {
  paperId: 'suraev-2026-thc-cbd-sleep',
  text: 'One night after one dose of THC with CBD, in 20 people with insomnia.',
  rows: [
    { minutes: 34, unit: 'minutes less dream sleep' },
    { minutes: 25, unit: 'minutes less sleep, a borderline result' },
  ],
}
/** In percentage points of the time people slept. */
export const NIGHT = {
  paperId: 'wang-2025-cbd-terpenes-sleep',
  points: 1.3,
  unit: 'percentage points more deep and dream sleep',
  text: 'With CBD and terpenes, in 125 people with insomnia. The bar is all the time they slept, which did not get longer.',
}

/* ---------- The heart: sizes of risk. The figures are `ranges` in the data, picked by paper and position. ---------- */

/** `range` is the place of the range in the paper's entry. */
export interface RangeGroup {
  name: string
  /** Here the smaller figure is the bad one, such as the chance of getting pregnant. */
  lessIsWorse?: true
  rows: { paperId: string; range: number; who: string }[]
}
export const HEART: RangeGroup[] = [
  {
    name: 'Heart attack',
    rows: [
      {
        paperId: 'mittleman-2001-heart-attack-trigger',
        range: 0,
        who: 'In the hour after smoking, a figure that rests on 9 people',
      },
      { paperId: 'storck-2025-cardiovascular', range: 0, who: 'Pooled studies, counted with other sudden heart trouble' },
      { paperId: 'theerasuwipakorn-2023-heart', range: 0, who: 'Pooled studies' },
      { paperId: 'jeffers-2024-heart-survey', range: 0, who: 'A survey, daily users' },
    ],
  },
  {
    name: 'Stroke',
    rows: [
      { paperId: 'storck-2025-cardiovascular', range: 1, who: 'Pooled studies' },
      { paperId: 'theerasuwipakorn-2023-heart', range: 1, who: 'Pooled studies' },
      { paperId: 'jeffers-2024-heart-survey', range: 1, who: 'A survey, daily users' },
    ],
  },
  { name: 'Death from heart disease', rows: [{ paperId: 'storck-2025-cardiovascular', range: 2, who: 'Pooled studies' }] },
  {
    name: 'All of these together',
    rows: [
      { paperId: 'theerasuwipakorn-2023-heart', range: 2, who: 'Pooled studies' },
      { paperId: 'keyhani-2025-veterans-heart', range: 0, who: 'Veterans with heart disease, followed for years' },
    ],
  },
  {
    name: 'Irregular heartbeat',
    rows: [
      { paperId: 'lin-2022-heart-rhythm', range: 0, who: 'Hospital records' },
      { paperId: 'teraoka-2024-heart-rhythm', range: 0, who: 'Frequent users, followed for years' },
    ],
  },
]

/* ---------- Nausea: placebo and capsule, out of a hundred ---------- */

export const CAPSULE = {
  paperId: 'grimison-2024-cinv',
  rows: [
    { name: 'No vomiting, and no rescue medicine needed', placebo: 8, given: 24, result: 'effect' },
    { name: 'Sedated', placebo: 7, given: 18, result: 'safety' },
    { name: 'Dizzy', placebo: 0, given: 10, result: 'safety' },
  ] satisfies { name: string; placebo: number; given: number; result: PaperResult }[],
}

/* ---------- Pregnancy: odds, harms first. The figures are `ranges` in the data. ---------- */

export const BIRTH: { paperId: string; rows: { range: number; name: string; studies: number; faint?: true }[] } = {
  paperId: 'lo-2025-pregnancy',
  rows: [
    { range: 0, name: 'Low birth weight', studies: 20 },
    { range: 1, name: 'Small babies', studies: 12 },
    { range: 2, name: 'Early birth', studies: 20 },
    { range: 3, name: 'Death around birth', studies: 6, faint: true },
  ],
}

/* ---------- Epilepsy: the seizures of a month, then how many fewer in each trial ---------- */

export const SEIZURES = {
  paperId: 'devinsky-2017-dravet',
  groups: [
    { name: 'With CBD', before: 12.4, during: 5.9 },
    { name: 'With placebo', before: 14.9, during: 14.1 },
  ],
  sure: [
    'Allowing for other differences, seizures fell 22.8 percentage points more with CBD. It could be anything from 5.4 to 41.1.',
    'In 43% of people on CBD they fell by half or more, against 27% on placebo. That gap may be chance.',
  ],
}
/** Percent fewer seizures than before the trial. Two figures with CBD are two doses, the lower one first. */
export const FEWER: { name: string; paperId: string; cbd: [number] | [number, number]; placebo: number }[] = [
  { name: 'Dravet syndrome', paperId: 'miller-2020-dravet', cbd: [48.7, 45.7], placebo: 26.9 },
  { name: 'Lennox-Gastaut syndrome', paperId: 'devinsky-2018-lennox-gastaut', cbd: [37.2, 41.9], placebo: 17.2 },
  { name: 'Lennox-Gastaut, second trial', paperId: 'thiele-2018-lennox-gastaut', cbd: [43.9], placebo: 21.8 },
  { name: 'Tuberous sclerosis', paperId: 'thiele-2021-tuberous-sclerosis', cbd: [48.6, 47.5], placebo: 26.5 },
]

/* ---------- Psychosis: odds ---------- */

export const ODDS = { paperId: 'di-forti-2019-psychosis', names: ['Daily use', 'Daily use of strong cannabis'] }

/* ---------- Depression: the trials that exist, and the place where one on depression would be ---------- */

/** Nine across and seven down, without the three by three in the middle, makes 54. */
export const NO_TRIAL = { paperId: 'wilson-2026-mental-health', trials: 54, across: 9, down: 7, hole: 3 }

/* ---------- Dependence: out of a hundred ---------- */

export const SHARES = {
  paperId: 'leung-2020-cud',
  groups: [
    { range: 0, what: 'have a cannabis use disorder', who: 'People who use cannabis.' },
    { range: 1, what: 'are dependent', who: 'People who use cannabis.' },
    { range: 2, what: 'become dependent', who: 'Young people who use it weekly or daily.' },
  ],
}

/** People who had used cannabis regularly and stopped. */
export const STOPPING = {
  paperId: 'bahji-2020-withdrawal',
  groups: [
    { range: 2, who: 'In the general population.' },
    { range: 1, who: 'In outpatient treatment.' },
    { range: 0, who: 'In hospital treatment.' },
  ],
}

/* ---------- Headache: out of a hundred attacks ---------- */

export const ATTACKS = {
  paperId: 'schuster-2026-acute-migraine',
  columns: ['Placebo', 'THC', 'THC and CBD'],
  rows: [
    { name: 'Attacks in which pain had eased after two hours', shares: [46.6, 68.9, 67.2], result: 'effect' },
    { name: 'Times people felt euphoric, an hour after use', shares: [7, 36, 29], result: 'safety' },
  ],
} as const

/* ---------- Muscle spasms: asked, and examined ---------- */

export const ASKED = {
  paperId: 'zajicek-2003-cams-spasticity',
  rows: [
    { name: 'Placebo', share: 46 },
    { name: 'THC', share: 60 },
    { name: 'Cannabis extract', share: 61 },
  ],
}
export const EXAMINED = {
  paperId: 'bethoux-2024-nabiximols-muscle-tone',
  rows: [
    { name: 'Placebo', drop: 0.26 },
    { name: 'THC and CBD spray', drop: 0.23 },
  ],
}

/* ---------- The bowel: a score that fell, and records that disagree ---------- */

export const CROHN = {
  paperId: 'naftali-2021-crohns-oil',
  lines: [
    { name: 'Placebo', from: 264, to: 237 },
    { name: 'CBD and THC oil', from: 282, to: 166 },
  ],
}
export const RECORDS: RangeGroup[] = [
  {
    name: 'One set of records: more trouble',
    rows: [
      { paperId: 'glickman-2024-bowel-disease-outcomes', range: 0, who: 'Visits to an emergency department' },
      { paperId: 'glickman-2024-bowel-disease-outcomes', range: 1, who: 'Stays in hospital' },
      { paperId: 'glickman-2024-bowel-disease-outcomes', range: 2, who: 'Prescribed opioids' },
    ],
  },
  {
    name: 'Another set: fewer complications',
    rows: [
      { paperId: 'mbachi-2019-crohns-hospital', range: 0, who: 'A fistula or an abscess' },
      { paperId: 'mbachi-2019-crohns-hospital', range: 1, who: 'The large bowel removed' },
    ],
  },
]

/* ---------- The lungs: what was in the fluid of each person, and what daily users report ---------- */

export const VAPING = { paperId: 'blount-2020-evali-vitamin-e', patients: 51, oil: 48, healthy: 99 }
export const BREATHING: RangeGroup[] = [
  {
    name: 'Asthma',
    rows: [
      { paperId: 'rustagi-2026-asthma-copd', range: 2, who: 'All adults asked' },
      { paperId: 'rustagi-2026-asthma-copd', range: 1, who: 'Those who never smoked tobacco' },
    ],
  },
  {
    name: 'COPD, a lasting lung disease',
    rows: [
      { paperId: 'rustagi-2026-asthma-copd', range: 3, who: 'All adults asked' },
      { paperId: 'rustagi-2026-asthma-copd', range: 0, who: 'Those who never smoked tobacco' },
    ],
  },
]

/* ---------- Small children: one dot for every child ---------- */

export const CALLS = {
  paperId: 'tweet-2023-edibles-children',
  years: [
    { year: 2017, children: 207 },
    { year: 2021, children: 3054 },
  ],
}

/* ---------- Alcohol: how badly the same people drove ---------- */

export const SWERVES = {
  paperId: 'zamarripa-2026-edibles-alcohol',
  drives: [
    { name: 'Placebo', score: 0.2 },
    { name: 'A little alcohol, 0.05%', score: 1.3 },
    { name: 'A brownie with 25 mg of THC', score: 1.5 },
    { name: 'More alcohol, 0.08%, the legal limit in most US states', score: 1.6 },
    { name: 'The brownie and a little alcohol', score: 2.5, both: true },
  ],
}

/* ---------- Glaucoma: nine people, one eye each ---------- */

export const EYES = {
  paperId: 'flach-2002-thc-glaucoma-program',
  people: 9,
  moments: [
    { count: 9, name: 'At first', text: 'The pressure in the eye fell in all of them.' },
    { count: 4, name: 'Goal reached', text: 'In four it fell as far as the doctors had aimed for.' },
    { count: 0, name: 'After nine months', text: 'The fall had not lasted, and nobody was still on it.' },
  ],
}

/* ---------- Dementia: who was asked ---------- */

export const DIAGNOSED: RangeGroup[] = [
  {
    name: 'Went to hospital because of cannabis',
    rows: [
      { paperId: 'myran-2025-cannabis-hospital-dementia', range: 1, who: 'Dementia, compared with the general population' },
      { paperId: 'myran-2025-cannabis-hospital-dementia', range: 0, who: 'Dementia, compared with other hospital patients' },
    ],
  },
  {
    name: 'Had a diagnosis of cannabis use disorder',
    rows: [{ paperId: 'ishrat-2026-dementia-risk', range: 0, who: 'Dementia, in US veterans' }],
  },
  {
    name: 'Had ever smoked cannabis, mostly when young',
    rows: [{ paperId: 'ding-2026-memory-complaints-women', range: 0, who: 'Complaints about memory, in women aged 65 or older' }],
  },
]

/* ---------- Fertility: sperm in two studies, then pregnancies ---------- */

export const SPERM = [
  {
    paperId: 'gundersen-2015-sperm-young-men',
    name: 'Young men in Denmark',
    text: '28% fewer in those who smoked cannabis more than once a week.',
    numbers: [28],
    /** For every hundred in the men who did not use cannabis. */
    perHundred: 100 - 28,
  },
  {
    paperId: 'nassan-2019-sperm-fertility-clinic',
    name: 'Men at a US fertility clinic',
    text: '62.7 million per mL in those who had ever smoked cannabis, against 45.4.',
    numbers: [62.7, 45.4],
    perHundred: Math.round((62.7 / 45.4) * 100),
  },
]
export const CONCEIVING: RangeGroup[] = [
  {
    name: 'The chance of pregnancy in a month',
    lessIsWorse: true,
    rows: [
      { paperId: 'wise-2018-trying-to-conceive', range: 0, who: 'The woman used cannabis every week' },
      { paperId: 'wise-2018-trying-to-conceive', range: 1, who: 'The man used cannabis every week' },
      { paperId: 'mumford-2021-trying-after-loss', range: 0, who: 'The woman used cannabis, and had lost a pregnancy before' },
    ],
  },
  {
    name: 'Losing the pregnancy',
    rows: [
      { paperId: 'harlow-2021-fathers-miscarriage', range: 0, who: 'The man had used cannabis every week' },
      { paperId: 'mumford-2021-trying-after-loss', range: 1, who: 'The woman had used cannabis, and had lost a pregnancy before' },
    ],
  },
]

/* ---------- Operations: one sheet per study, then complications ---------- */

export const AFTERWARDS = {
  paperId: 'king-2026-pain-after-surgery',
  studies: 42,
  groups: [
    { count: 14, name: 'found more pain', result: 'safety' },
    { count: 10, name: 'found no difference', result: 'null' },
    { count: 2, name: 'found less pain', result: 'effect' },
    { count: 16, name: 'did not report pain', result: 'none' },
  ],
} as const
export const COMPLICATIONS: RangeGroup[] = [
  {
    name: 'After a planned operation, with cannabis use disorder',
    rows: [
      { paperId: 'goel-2020-surgery-heart-attack', range: 1, who: 'A heart attack' },
      { paperId: 'goel-2020-surgery-heart-attack', range: 0, who: 'Any complication, in the same records' },
      { paperId: 'potnuru-2023-surgery-complications', range: 0, who: 'Death or a serious complication, in newer records' },
    ],
  },
  {
    name: 'After a new knee',
    rows: [
      { paperId: 'turan-2024-joint-replacement', range: 0, who: 'A blood clot in the leg' },
      { paperId: 'turan-2024-joint-replacement', range: 1, who: 'A second operation' },
    ],
  },
]

/* ---------- Other medicines ---------- */

/** How many times as much was in the blood, by one study. `range` is the place of its range in the data, if the abstract has one. */
export interface Bar {
  times: number
  who: string
  paperId: string
  range?: number
  /** Few people and nobody to compare them with. */
  unsure?: true
}
export interface MedicineGroup {
  name: string
  medicines: {
    name: string
    text: string
    bars?: Bar[]
    paperIds: [string, ...string[]]
    result: PaperResult
  }[]
}
export const KNOWN: MedicineGroup[] = [
  {
    name: 'Epilepsy medicines',
    medicines: [
      {
        name: 'clobazam',
        text: 'CBD raised its active breakdown product to between 2.6 and 6 times the amount, in three studies.',
        bars: [
          {
            times: 2.6,
            who: '10 people with epilepsy, and 3 on placebo',
            paperId: 'vanlandingham-2020-cbd-clobazam',
            range: 0,
          },
          {
            times: 3.4,
            who: '12 healthy adults, no placebo',
            paperId: 'morrison-2019-cbd-epilepsy-medicines',
            range: 0,
          },
          {
            times: 6,
            who: '13 children with epilepsy, nobody to compare them with. The figure is very uncertain',
            paperId: 'geffrey-2015-clobazam-children',
            range: 0,
            unsure: true,
          },
        ],
        paperIds: ['vanlandingham-2020-cbd-clobazam', 'morrison-2019-cbd-epilepsy-medicines', 'geffrey-2015-clobazam-children'],
        result: 'safety',
      },
      {
        name: 'stiripentol',
        text: 'CBD raised it 1.6-fold in healthy adults and 1.3-fold in people with epilepsy.',
        bars: [
          {
            times: 1.3,
            who: '9 people with epilepsy, no comparison with placebo worked out',
            paperId: 'ben-menachem-2020-stiripentol-valproate',
            range: 0,
          },
          {
            times: 1.6,
            who: '12 healthy adults, no placebo',
            paperId: 'morrison-2019-cbd-epilepsy-medicines',
            range: 1,
          },
        ],
        paperIds: ['ben-menachem-2020-stiripentol-valproate', 'morrison-2019-cbd-epilepsy-medicines'],
        result: 'safety',
      },
      {
        name: 'valproate',
        text: 'CBD did not change its level in a way that matters for patients. But in one trial, all 16 children on CBD whose liver values rose also took valproate. Case reports name it too.',
        paperIds: [
          'miller-2020-dravet',
          'morrison-2019-cbd-epilepsy-medicines',
          'ben-menachem-2020-stiripentol-valproate',
          'nachnani-2024-interactions',
        ],
        result: 'safety',
      },
    ],
  },
  {
    name: 'Blood thinners',
    medicines: [
      {
        name: 'warfarin',
        text: 'In seven published cases, five people needed a new dose. Two had side effects.',
        paperIds: ['nachnani-2024-interactions'],
        result: 'safety',
      },
    ],
  },
  {
    name: 'Antidepressants',
    medicines: [
      {
        name: 'citalopram',
        text: 'While taking CBD, 19 healthy adults were exposed to 43% more of it.',
        bars: [{ times: 1.43, who: '19 healthy adults, no placebo', paperId: 'salcedo-2026-cbd-citalopram', range: 0 }],
        paperIds: ['salcedo-2026-cbd-citalopram'],
        result: 'safety',
      },
      {
        name: 'escitalopram',
        text: 'Six people on this or citalopram had more of it in their blood with CBD.',
        paperIds: ['anderson-2021-cbd-citalopram'],
        result: 'safety',
      },
      {
        name: 'sertraline',
        text: 'Only a computer model and a lab test, and they disagree.',
        paperIds: ['vaughn-2021-antidepressants-thc', 'anderson-2021-cbd-citalopram'],
        result: 'mixed',
      },
    ],
  },
  {
    name: 'After a transplant',
    medicines: [
      {
        name: 'tacrolimus and sirolimus',
        text: 'A high dose of CBD raised the total amount of tacrolimus to 3.1 times the usual. Case reports link THC, CBD or cannabis to interactions with both.',
        bars: [{ times: 3.1, who: '12 healthy people, no placebo', paperId: 'so-2025-cbd-tacrolimus', range: 1 }],
        paperIds: ['so-2025-cbd-tacrolimus', 'nachnani-2024-interactions'],
        result: 'safety',
      },
    ],
  },
  {
    name: 'Cancer medicines',
    medicines: [
      {
        name: 'tamoxifen',
        text: 'One woman had less of its active form in her blood while she took CBD.',
        paperIds: ['parihar-2022-tamoxifen'],
        result: 'safety',
      },
      {
        name: 'irinotecan and docetaxel',
        text: 'Cannabis tea did not clearly change them, in 12 people each.',
        paperIds: ['engels-2007-cancer-drugs'],
        result: 'null',
      },
    ],
  },
  {
    name: 'Strong painkillers',
    medicines: [
      {
        name: 'morphine',
        text: 'CBD hardly changed it in 20 healthy adults.',
        paperIds: ['salcedo-2026-cbd-citalopram'],
        result: 'null',
      },
    ],
  },
]

/** Groups that no paper in the library tested together with cannabis. `words` must not stand in any entry. */
export const MISSING: { name: string; words: RegExp }[] = [
  { name: 'blood pressure pills', words: /antihypertensive|beta.?blocker|amlodipine|lisinopril|ramipril|metoprolol|losartan/i },
  { name: 'diabetes medicines', words: /insulin|metformin|diabet|semaglutide/i },
  { name: 'the contraceptive pill', words: /contracept|birth control/i },
  { name: 'painkillers such as ibuprofen and paracetamol', words: /ibuprofen|paracetamol|acetaminophen|aspirin|naproxen|nsaid/i },
  { name: 'sleeping pills', words: /sleeping pill|zopiclone|hypnotic drug/i },
  { name: 'cholesterol medicines', words: /\bstatin|atorvastatin|simvastatin|cholesterol medicine/i },
  { name: 'ADHD medicines', words: /methylphenidate|amphetamine salts|ritalin|adderall/i },
  { name: 'lithium', words: /lithium/i },
  { name: 'antibiotics', words: /antibiotic|amoxicillin|rifampi/i },
  { name: 'allergy pills', words: /antihistamine|cetirizine|loratadine/i },
  { name: 'HIV medicines', words: /antiretroviral|\bHIV\b/ },
]

/* ---------- Parkinson's disease, tremor and tics ---------- */

/** Two trials of essential tremor, both without a clear difference. */
export const SPIRALS = { paperIds: ['longardner-2025-essential-tremor', 'santos-de-alencar-2021-cbd-tremor'] }
export const EASED: { paperId: string; name: string; placebo: number; given: number; text: string; result: PaperResult }[] = [
  {
    paperId: 'liu-2024-parkinson-cbd-thc',
    name: 'Parkinson’s disease',
    placebo: 2.77,
    given: 4.57,
    text: 'Points less on a scale of 0 to 132 for movement. 61 people took an oil with CBD and a little THC, or placebo. The gap may be chance.',
    result: 'null',
  },
  {
    paperId: 'muller-vahl-2023-tics',
    name: 'Tics',
    placebo: 9.1,
    given: 21.9,
    text: 'Percent of people whose tics fell by at least a quarter. 97 people used a THC and CBD spray, or placebo. The gap may be chance.',
    result: 'null',
  },
  {
    paperId: 'mosley-2023-tourette',
    name: 'Severe Tourette syndrome',
    placebo: 2.5,
    given: 8.9,
    text: 'Points less on the tic score. 22 people took an oil with THC and CBD, and placebo. A clear gap, in a very small trial.',
    result: 'effect',
  },
]

/* ---------- ADHD: out of a hundred young adults ---------- */

export const CLASSMATES = {
  paperId: 'molina-2018-adhd-young-adults',
  children: 547,
  classmates: 258,
  rows: [
    { name: 'use cannabis every week', adhd: 32.8, others: 21.3 },
    { name: 'use it every day', adhd: 22.4, others: 10.9 },
    { name: 'had begun young', adhd: 48.5, others: 34.7 },
  ],
}

/* ---------- Opioids: one method, two answers, in percent ---------- */

export const LAWS = [
  { paperId: 'bachhuber-2014-medical-laws-deaths', range: 0, more: false, from: 1999, to: 2010 },
  { paperId: 'shover-2019-laws-deaths-reversed', range: 0, more: true, from: 1999, to: 2017 },
]
export const OPIOIDS: RangeGroup[] = [
  {
    name: 'Cannabis medicine next to opioids, compared with placebo',
    rows: [
      { paperId: 'noori-2021-opioid-dose-review', range: 0, who: 'Nausea, in people with cancer pain' },
      { paperId: 'noori-2021-opioid-dose-review', range: 1, who: 'Vomiting, in the same people' },
    ],
  },
  {
    name: 'Cannabis use during treatment for opioid addiction',
    rows: [{ paperId: 'costa-2024-cannabis-opioid-treatment', range: 0, who: 'Using other opioids again' }],
  },
]

/* ---------- The skin ---------- */

export const PATCHES = {
  paperId: 'gao-2022-cbd-aspartame-eczema',
  rows: [
    { name: 'Placebo', clear: 15 },
    { name: 'CBD alone', clear: 20 },
    { name: 'CBD mixed with aspartame', clear: 50 },
  ],
}
export const ITCH = {
  paperId: 'anumas-2024-cream-dialysis-itch',
  lines: [
    { name: 'Cream without cannabis', from: 6.7, to: 3.6 },
    { name: 'Cream with cannabis oil', from: 6.6, to: 2.6 },
  ],
}

/* ---------- Vaping: where it came from, what was in it, and what goes with it ---------- */

export const BOUGHT = { paperId: 'ellington-2020-evali-sources', asked: 809, informal: 78, shops: 16 }
export const FAILED = {
  paperId: 'jameson-2022-contaminants',
  rows: [
    { name: 'flower samples', share: 2.3, tested: 5654 },
    { name: 'extracts, vape cartridges among them', share: 9.2, tested: 3760 },
  ],
}
export const VAPOUR: RangeGroup[] = [
  {
    name: 'Young adults who vape cannabis often',
    rows: [
      { paperId: 'braymiller-2020-vaping-symptoms', range: 0, who: 'Lasting cough, phlegm or bronchitis' },
      { paperId: 'braymiller-2020-vaping-symptoms', range: 1, who: 'Wheezing' },
    ],
  },
  {
    name: 'Cannabis use noted in health records',
    rows: [
      { paperId: 'benedict-2020-fungal-infections', range: 0, who: 'Any fungal infection, which is rare' },
      { paperId: 'benedict-2020-fungal-infections', range: 1, who: 'A mould infection' },
    ],
  },
]

/* ---------- Diabetes ---------- */

export const AGE = { paperId: 'danielsson-2016-type-2-diabetes', before: 0.68, after: 0.94 }
export const SUGAR: RangeGroup[] = [
  {
    name: 'Type 2 diabetes',
    rows: [
      { paperId: 'mousavi-2023-type-2-diabetes', range: 0, who: 'Pooled, mostly surveys at one moment' },
      { paperId: 'danielsson-2016-type-2-diabetes', range: 0, who: 'Sweden, followed for years, age allowed for' },
      { paperId: 'zhou-2026-metabolic-disease-uk', range: 0, who: 'UK health data, followed over time' },
    ],
  },
  {
    name: 'Ketoacidosis, in people with type 1 diabetes',
    rows: [
      { paperId: 'porr-2020-diabetes-review', range: 0, who: 'One study in a review, 450 adults' },
      { paperId: 'kinney-2020-ketoacidosis', range: 0, who: 'A US registry, 932 adults' },
    ],
  },
]

/* ---------- Periods, endometriosis and menopause ---------- */

export const HALVED = { paperId: 'anelli-2026-cbd-endometriosis', women: 102, share: 40 }
export const MENOPAUSE = {
  paperId: 'haramshahi-2024-lavender-menopause',
  lines: [
    { name: 'Placebo', from: 27.4, to: 17.6 },
    { name: 'Lavender oil capsules', from: 27.4, to: 17.7 },
  ],
}
export const SEARCHED = { paperId: 'mejia-gomez-2021-menopause-review', records: 564, fit: 3 }

/* ---------- Getting older ---------- */

/** Out of a hundred people seen in an emergency department, those who came back after a fall within three years. */
export const FALLS = {
  paperId: 'myran-2026-falls-after-cannabis-visit',
  years: 3,
  rows: [
    { name: 'came because of cannabis', share: 13, text: '13.0' },
    { name: 'came for another reason', share: 8, text: '7.6' },
  ],
}
export const VISITS = { paperId: 'han-2023-california-older-visits', first: { year: 2005, visits: 366 }, last: { year: 2019, visits: 12167 } }
export const OLDER: RangeGroup[] = [
  {
    name: 'Side effects in trials, people 50 and older',
    rows: [
      { paperId: 'velayudhan-2021-safety-over-50', range: 0, who: 'Medicines with THC' },
      { paperId: 'velayudhan-2021-safety-over-50', range: 1, who: 'THC and CBD together' },
      { paperId: 'velayudhan-2021-safety-over-50', range: 2, who: 'Stopped because of them, THC and CBD together' },
      { paperId: 'velayudhan-2021-safety-over-50', range: 3, who: 'CBD alone' },
    ],
  },
  {
    name: 'A fall, after emergency care because of cannabis',
    rows: [
      { paperId: 'myran-2026-falls-after-cannabis-visit', range: 0, who: 'Aged 50 or older' },
      { paperId: 'myran-2026-falls-after-cannabis-visit', range: 1, who: 'Aged 65 or older' },
    ],
  },
  {
    name: 'Visits for cannabis poisoning, against the time before it was legal',
    rows: [
      { paperId: 'stall-2024-older-poisonings-edibles', range: 0, who: 'Once dried flower was sold' },
      { paperId: 'stall-2024-older-poisonings-edibles', range: 1, who: 'Once edibles were sold too' },
    ],
  },
  {
    name: 'Together with illness and medicines',
    rows: [
      { paperId: 'berete-2025-older-medicine-interactions', range: 0, who: 'Poisoning from a medicine where the dose is critical' },
      { paperId: 'berete-2025-older-medicine-interactions', range: 1, who: 'Bleeding with the blood thinner warfarin' },
      { paperId: 'delaporte-2026-delirium-after-surgery', range: 0, who: 'Confusion after a major operation' },
      { paperId: 'han-2026-older-use-disorder', range: 0, who: 'A cannabis use disorder, if it is smoked' },
    ],
  },
]

/* ---------- The liver ---------- */

/** The same single dose of CBD, in the blood of people with a healthy and with a damaged liver. */
export const LIVERS = {
  paperId: 'taylor-2019-cbd-damaged-liver',
  dose: 200,
  rows: [
    { name: 'Healthy liver', times: 1 },
    { name: 'Moderate damage', times: 2.45 },
    { name: 'Severe damage', times: 5.15 },
  ],
}
export const LIVER: RangeGroup[] = [
  {
    name: 'CBD, compared with placebo',
    rows: [
      { paperId: 'lo-2023-cbd-liver-review', range: 0, who: 'Raised liver enzymes, in 12 trials' },
      { paperId: 'lo-2023-cbd-liver-review', range: 1, who: 'A liver injury caused by it, none of them severe' },
    ],
  },
  {
    name: 'CBD in the blood, compared with a healthy liver',
    rows: [
      { paperId: 'taylor-2019-cbd-damaged-liver', range: 0, who: 'Moderate damage' },
      { paperId: 'taylor-2019-cbd-damaged-liver', range: 1, who: 'Severe damage' },
    ],
  },
  {
    name: 'Fatty liver, in people who use cannabis',
    rows: [
      { paperId: 'farooqui-2019-liver-scarring-review', range: 2, who: 'Pooled studies' },
      { paperId: 'hezode-2008-hepatitis-c-fatty-liver', range: 0, who: 'Daily smokers with hepatitis C, a very fatty liver' },
    ],
  },
  {
    name: 'Scarring of the liver, in people who use cannabis',
    rows: [
      { paperId: 'farooqui-2019-liver-scarring-review', range: 0, who: 'With hepatitis C' },
      { paperId: 'farooqui-2019-liver-scarring-review', range: 1, who: 'Faster scarring, with hepatitis C and HIV' },
      { paperId: 'brunet-2013-hiv-hepatitis-c-progression', range: 0, who: 'Marked scarring, per 10 joints more a week' },
      { paperId: 'brunet-2013-hiv-hepatitis-c-progression', range: 1, who: 'Cirrhosis or liver failure, per 10 joints more a week' },
    ],
  },
  {
    name: 'In people who already have cirrhosis',
    rows: [
      { paperId: 'alvina-2026-cirrhosis-use-disorder', range: 0, who: 'Death within a year, with a cannabis use disorder' },
      { paperId: 'alvina-2026-cirrhosis-use-disorder', range: 1, who: 'Intensive care' },
      { paperId: 'alvina-2026-cirrhosis-use-disorder', range: 2, who: 'Pneumonia' },
      { paperId: 'sobotka-2021-cirrhosis-hospital', range: 0, who: 'Death in hospital, with any recorded use' },
      { paperId: 'sobotka-2021-cirrhosis-hospital', range: 1, who: 'In hospital for confusion caused by the liver' },
    ],
  },
  {
    name: 'In people with an alcohol use disorder',
    rows: [
      { paperId: 'fakhoury-2025-alcohol-liver-disease', range: 0, who: 'Liver disease, with a cannabis use disorder too' },
      { paperId: 'fakhoury-2025-alcohol-liver-disease', range: 1, who: 'Death within 3 years' },
    ],
  },
]

/* ---------- Bipolar disorder ---------- */

export const SHRINKS = {
  paperId: 'denissoff-2022-finnish-cohort',
  rows: [
    { name: 'At first sight', times: 3.46 },
    { name: 'With alcohol, smoking and other drugs counted in', times: 1.7 },
  ],
}
export const LIFTED = { paperId: 'pinto-2024-cbd-bipolar-depression', people: 35, placebo: 14.56, given: 15.38 }
export const BIPOLAR: RangeGroup[] = [
  {
    name: 'A later diagnosis of bipolar disorder',
    rows: [
      { paperId: 'sanjuan-ortiz-2027-onset-bipolar', range: 0, who: 'Pooled, 8 studies over time' },
      { paperId: 'jefsen-2023-danish-registers', range: 0, who: 'Danish men with a cannabis use disorder' },
      { paperId: 'jefsen-2023-danish-registers', range: 1, who: 'Danish women with a cannabis use disorder' },
      { paperId: 'denissoff-2022-finnish-cohort', range: 0, who: 'Finnish teenagers, other drugs counted in' },
    ],
  },
  { name: 'Later symptoms of mania', rows: [{ paperId: 'sanjuan-ortiz-2027-onset-bipolar', range: 1, who: 'Pooled, 6 studies over time' }] },
]

/* ---------- Teeth and gums ---------- */

/** Out of a hundred New Zealanders, those with new loss of the tissue that holds the teeth. */
export const TEETH = {
  paperId: 'thomson-2008-gum-disease-dunedin',
  people: 903,
  rows: [
    { name: 'never smoked cannabis', share: 6.5 },
    { name: 'smoked some', share: 11.2 },
    { name: 'smoked the most', share: 23.6 },
  ],
}
export const TOOTHACHE = {
  paperId: 'chrepa-2024-cbd-toothache',
  lines: [
    { name: 'Placebo', from: 63, to: 48 },
    { name: 'One dose of CBD', from: 63, to: 21 },
    { name: 'A larger dose', from: 69, to: 20 },
  ],
}
export const MOUTH: RangeGroup[] = [
  {
    name: 'In people who use cannabis',
    rows: [
      { paperId: 'chisini-2019-gum-disease-review', range: 0, who: 'Gum disease, in 4 pooled studies' },
      { paperId: 'thomson-2008-gum-disease-dunedin', range: 0, who: 'New loss of gum tissue, with the most use' },
      { paperId: 'merrill-2026-tooth-loss', range: 0, who: '6 or more teeth lost but not all, with use on 20 to 30 days a month' },
      { paperId: 'chaffee-2023-dry-mouth-teenagers', range: 0, who: 'A dry mouth in teenagers, with use on 6 or more days a month' },
    ],
  },
  {
    name: 'Cancer, after a diagnosed problem with cannabis',
    rows: [
      { paperId: 'gallagher-2024-head-neck-cancer', range: 0, who: 'Any cancer of the head and neck' },
      { paperId: 'gallagher-2024-head-neck-cancer', range: 1, who: 'The mouth' },
      { paperId: 'gallagher-2024-head-neck-cancer', range: 2, who: 'The middle throat' },
      { paperId: 'gallagher-2024-head-neck-cancer', range: 3, who: 'The voice box' },
    ],
  },
]

/* ---------- Dogs and cats ---------- */

export const SIGNS = {
  paperId: 'binagia-2024-dogs-thc-poisoning',
  dogs: 223,
  rows: [
    { name: 'walked unsteadily', share: 88.3 },
    { name: 'were oversensitive to touch or sound', share: 75.3 },
    { name: 'leaked urine', share: 45.7 },
    { name: 'vomited', share: 26 },
  ],
}
export const ALP = {
  paperId: 'corsato-alvarenga-2024-dogs-long-term-cbd',
  dogs: 18,
  weeks: 36,
  normal: 140,
  rows: [
    { name: 'Placebo', value: 61.14 },
    { name: 'CBD every day', value: 284.5 },
    { name: 'More CBD every day', value: 373.5 },
  ],
}
export const CARRIER = { paperId: 'weller-2024-cats-carrier-cbd', cats: 40, placebo: 36.72, given: 36.92 }

/* ---------- Sport and exercise ---------- */

export const FINISH = { paperId: 'ewell-2022-thc-edible-cycling', people: 9, minutes: 20, placebo: 253, given: 251 }
export const SORE = { paperId: 'stauffer-2026-cbd-muscle-injury', people: 29, placebo: 61.6, given: 47.8 }
export const ACTIVE: RangeGroup[] = [
  {
    name: 'In people who use cannabis',
    rows: [
      { paperId: 'xue-2025-activity-meter', range: 0, who: 'Time spent sitting, against other adults' },
      { paperId: 'elias-2026-daily-steps-heartbeat', range: 0, who: 'Extra heartbeats, on days with cannabis against days without' },
    ],
  },
]

/* ---------- Taking too much ---------- */

/** When 20 people who rarely use cannabis felt it, in hours after the brownie or the vapour. */
export const LATE = {
  paperId: 'spindle-2021-eaten-vaped-thc',
  people: 20,
  rows: [
    { name: 'Eaten', amount: 25, from: 1, to: 6, peak: 2, blood: 3.06 },
    { name: 'Inhaled', amount: 20, from: 0, to: 5, peak: 0, blood: 37.24 },
  ],
}
export const OVERSIZED = { paperId: 'monte-2019-edibles-emergency', sold: 0.32, visits: 10.7 }
export const STRONG: RangeGroup[] = [
  {
    name: 'A severe outcome, among calls to US poison centers',
    rows: [
      { paperId: 'choi-2021-poison-centers-older', range: 0, who: 'Other products, against the plant itself' },
      { paperId: 'choi-2021-poison-centers-older', range: 1, who: 'Synthetic cannabinoids, against the plant itself' },
    ],
  },
  {
    name: 'In the years after hospital care because of cannabis',
    rows: [{ paperId: 'myran-2025-hospital-care-deaths', range: 0, who: 'Death from any cause' }],
  },
]

/* ---------- Tobacco ---------- */

/** How many out of a hundred users mostly mixed cannabis with tobacco. */
export const JOINTS = {
  paperId: 'hindocha-2016-joints-countries',
  asked: 33687,
  year: 2014,
  rows: [
    { name: 'European countries', low: 77.2, high: 90.9 },
    { name: 'Australia', low: 51.6 },
    { name: 'Canada', low: 16 },
    { name: 'United States', low: 4.4 },
  ] as { name: string; low: number; high?: number }[],
}
export const QUITTERS = { paperId: 'mcclure-2026-quitting-with-cannabis', people: 181, weeks: 12, without: 59, given: 33 }
export const TOBACCO: RangeGroup[] = [
  {
    name: 'Quitting, people who use cannabis against others',
    lessIsWorse: true,
    rows: [
      { paperId: 'costa-2027-quitting-tobacco-review', range: 0, who: 'Tobacco, 18 studies' },
      { paperId: 'gilman-2025-cannabis-quitting-vapes', range: 0, who: 'Nicotine vapes, with use on 4 to 7 days a week' },
    ],
  },
  {
    name: 'Quitting, people without cannabis against users',
    lessIsWorse: true,
    rows: [{ paperId: 'mcclure-2026-quitting-with-cannabis', range: 0, who: 'Cigarettes, with medicine and counselling' }],
  },
  {
    name: 'Planning to seek help with tobacco',
    lessIsWorse: true,
    rows: [{ paperId: 'hindocha-2016-joints-countries', range: 0, who: 'People who do not mix the two against those who do' }],
  },
  {
    name: 'Starting the other one later',
    rows: [
      { paperId: 'yimer-2024-which-comes-first', range: 0, who: 'Cannabis, after nicotine' },
      { paperId: 'yimer-2024-which-comes-first', range: 1, who: 'Nicotine, after cannabis' },
    ],
  },
]

/* ---------- Delta-8 and HHC ---------- */

export const PENS = { paperId: 'meehan-atrash-2022-delta-8-vapes', pens: 27, right: 0, hidden: 11, off: 40 }
export const CENTERS = { paperId: 'burgess-2024-delta-8-poison-centers', cases: 5022, children: 30.1, serious: 38.4 }
export const TODDLERS = { paperId: 'weigel-2026-hemp-thc-children', hemp: 11.3, ordinary: 8.58, cases: [2169, 9667] }

/* ---------- CBN and CBG ---------- */

/** What was measured, and the range around it. Below zero is in favour of the cannabinoid. */
export const NIGHTS = [
  { paperId: 'lavender-2026-cbn-insomnia', name: 'Minutes awake at night, one dose of 300 mg of CBN', value: -6.3, low: -18.2, high: 5.5, unit: 'minutes', ends: [-20, 20] },
  { paperId: 'emerson-2026-cbg-veterans-sleep', name: 'Points on a sleep questionnaire out of 100, CBG for 4 weeks', value: 4.4, low: -4.1, high: 13, unit: 'points', ends: [-20, 20] },
]
export const CALMER = { paperId: 'cuttler-2024-cbg-anxiety', people: 34, placebo: 0.66, given: 0.95 }
export const FITS = { paperId: 'brodie-2021-cbdv-seizures', placebo: 37.7, given: 40.5, sick: { placebo: 48.1, given: 72.8 } }
export const RESTED: RangeGroup[] = [
  { name: 'Better sleep quality, compared with placebo', lessIsWorse: true, rows: [{ paperId: 'bonn-miller-2024-cbn-sleep', range: 0, who: 'CBN for seven nights' }] },
]

/* ---------- The kidneys ---------- */

export const GRAFTS = {
  paperId: 'alhamad-2019-kidney-transplant',
  years: 2,
  rows: [
    { name: 'of others with a new kidney', share: 6.3 },
    { name: 'of people with problem cannabis use after the operation', share: 21.6 },
  ],
}
export const LEVELS = { paperId: 'so-2025-cbd-tacrolimus', people: 12, total: 3.1 }
export const KIDNEYS: RangeGroup[] = [
  {
    name: 'In people who use cannabis',
    rows: [
      { paperId: 'dellepiane-2023-kidney-disease-genes', range: 0, who: 'Chronic kidney disease, with daily use' },
      { paperId: 'di-2023-kidney-stones', range: 0, who: 'Kidney stones, in men' },
      { paperId: 'rein-2024-kidneys-after-hospital', range: 0, who: 'Kidney disease that gets to a worse stage' },
      { paperId: 'alhamad-2019-kidney-transplant', range: 0, who: 'Losing a new kidney, with problem use after the operation' },
    ],
  },
  {
    name: 'A transplant medicine in the blood, with a high dose of CBD',
    rows: [
      { paperId: 'so-2025-cbd-tacrolimus', range: 1, who: 'The total amount of tacrolimus' },
      { paperId: 'so-2025-cbd-tacrolimus', range: 0, who: 'The highest level' },
    ],
  },
]

/* ---------- Infections and immunity ---------- */

/** Fungal infections, out of ten thousand people. */
export const SPORES = { paperId: 'benedict-2020-fungal-infections', rows: [
  { name: 'with no note of cannabis', share: 0.03 },
  { name: 'with a note of cannabis use', share: 0.08 },
] }
export const RECOVERED = { paperId: 'crippa-2022-cbd-covid-trial', people: 91, day: 28, placebo: 90.2, given: 83.3 }
export const SHOTS = { paperId: 'kiertscher-2018-hepatitis-b-vaccine', each: 9, without: 8, given: 6 }
export const INFECTIONS: RangeGroup[] = [
  {
    name: 'COVID-19, with cannabis use in the records',
    rows: [
      { paperId: 'griffith-2024-covid-outcomes', range: 0, who: 'A hospital stay' },
      { paperId: 'griffith-2024-covid-outcomes', range: 1, who: 'Death' },
    ],
  },
  {
    name: 'Other infections',
    rows: [
      { paperId: 'quint-2020-hiv-pneumonia', range: 0, who: 'Pneumonia in men with HIV who smoke cannabis every week' },
      { paperId: 'moore-2024-organ-donor-infections', range: 0, who: 'An infection after a transplant, when the donor had used cannabis' },
    ],
  },
]

/* ---------- The brain ---------- */

export const MEASURES = { paperId: 'ishrat-2024-uk-biobank-brain', people: 15896, all: 3921, differ: 40 }
/** Docking sites of THC, a hundred in people who do not use it. */
export const DOCKS = { paperId: 'hirvonen-2012-cb1-daily-smokers', daily: 30, others: 28, fewer: 20, again: 14, days: 26 }
export const INJURY = { paperId: 'maas-2006-dexanabinol-head-injury', people: 861, placebo: 51, given: 50 }

/* ---------- Tolerance and breaks ---------- */

/** Withdrawal, in days after the last use: when it began, when it was worst, and when it was mostly over. */
export const STOPPED = { paperId: 'budney-2003-withdrawal-days', people: 18, begins: [1, 3], worst: [2, 6], over: [4, 14] }
export const LAST_TIME = {
  paperId: 'coughlin-2021-withdrawal-two-years',
  people: 527,
  rows: [
    { name: 'mild, or next to none', share: 41 },
    { name: 'moderate', share: 34 },
    { name: 'severe', share: 25 },
  ],
}
export const COUGH = {
  paperId: 'hancox-2015-quitting-and-cough',
  people: 161,
  rows: [
    { name: 'A morning cough', before: 29, after: 20 },
    { name: 'Phlegm', before: 26, after: 14 },
    { name: 'Wheezing', before: 45, after: 35 },
  ],
}
export const COUGHING: RangeGroup[] = [
  {
    name: 'In people who used cannabis at least 52 times a year',
    rows: [
      { paperId: 'hancox-2015-quitting-and-cough', range: 0, who: 'A morning cough' },
      { paperId: 'hancox-2015-quitting-and-cough', range: 1, who: 'Phlegm' },
      { paperId: 'hancox-2015-quitting-and-cough', range: 2, who: 'Wheezing' },
    ],
  },
]
