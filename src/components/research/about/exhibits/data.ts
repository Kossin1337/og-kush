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

/* ---------- Sleep: dials ---------- */

export interface Dial {
  /** What the whole disc stands for. */
  whole: number
  part: number
  /** In the disc. */
  figure: string
  unit: string
  text: string
  paperId: string
  result: PaperResult
}
export const DIALS: Dial[] = [
  {
    whole: 60,
    part: 34,
    figure: '34',
    unit: 'minutes less dream sleep',
    text: 'After one dose of THC with CBD, in 20 people with insomnia. The disc is an hour.',
    paperId: 'suraev-2026-thc-cbd-sleep',
    result: 'mixed',
  },
  {
    whole: 60,
    part: 25,
    figure: '25',
    unit: 'minutes less sleep',
    text: 'The same night and the same people. A borderline result.',
    paperId: 'suraev-2026-thc-cbd-sleep',
    result: 'mixed',
  },
  {
    whole: 100,
    part: 8,
    figure: '8',
    unit: 'more in 100 slept noticeably better',
    text: 'In pooled trials of people with chronic pain. The disc is a hundred people.',
    paperId: 'aminilari-2022-sleep',
    result: 'effect',
  },
  {
    whole: 100,
    part: 29,
    figure: '29',
    unit: 'more in 100 felt dizzy',
    text: 'In the same review, in trials of 3 months or longer.',
    paperId: 'aminilari-2022-sleep',
    result: 'safety',
  },
  {
    whole: 100,
    part: 1.3,
    figure: '1.3%',
    unit: 'more deep and dream sleep',
    text: 'With CBD and terpenes, in 125 people with insomnia. The disc is all the time they slept, which did not get longer.',
    paperId: 'wang-2025-cbd-terpenes-sleep',
    result: 'effect',
  },
]

/* ---------- The heart: sizes of risk. The figures are `ranges` in the data, picked by paper and position. ---------- */

export const HEART: { name: string; rows: { paperId: string; range: number; who: string }[] }[] = [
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

/* ---------- Epilepsy: seizures a month ---------- */

export const SEIZURES = {
  paperId: 'devinsky-2017-dravet',
  groups: [
    { name: 'With CBD', before: 12.4, during: 5.9 },
    { name: 'With placebo', before: 14.9, during: 14.1 },
  ],
}

/* ---------- Psychosis: odds ---------- */

export const ODDS = { paperId: 'di-forti-2019-psychosis', names: ['Daily use', 'Daily use of strong cannabis'] }

/* ---------- Dependence: out of a hundred ---------- */

export const SHARES = {
  paperId: 'leung-2020-cud',
  groups: [
    { range: 0, who: 'people who use cannabis', what: 'meet the criteria for a cannabis use disorder' },
    { range: 1, who: 'people who use cannabis', what: 'meet those for dependence' },
    { range: 2, who: 'young people who use it weekly or daily', what: 'become dependent' },
  ],
}

/* ---------- Other medicines ---------- */

export interface MedicineGroup {
  name: string
  medicines: {
    name: string
    text: string
    /** How many times as much was in the blood. */ times?: number[]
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
        times: [2.6, 3.4, 6],
        paperIds: ['vanlandingham-2020-cbd-clobazam', 'morrison-2019-cbd-epilepsy-medicines', 'geffrey-2015-clobazam-children'],
        result: 'safety',
      },
      {
        name: 'stiripentol',
        text: 'CBD raised it 1.6-fold in healthy adults.',
        times: [1.6],
        paperIds: ['morrison-2019-cbd-epilepsy-medicines'],
        result: 'safety',
      },
      {
        name: 'valproate',
        text: 'Case reports name it. CBD did not change its level in a way that matters for patients.',
        paperIds: ['nachnani-2024-interactions', 'morrison-2019-cbd-epilepsy-medicines'],
        result: 'mixed',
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
        text: 'After 12 days of CBD, 20 healthy adults were exposed to 43% more of it.',
        times: [1.43],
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
        text: 'Case reports link THC, CBD or cannabis to interactions.',
        paperIds: ['nachnani-2024-interactions'],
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
  { name: 'medicines for psychosis', words: /antipsychotic|olanzapine|quetiapine|clozapine|risperidone/i },
  { name: 'ADHD medicines', words: /methylphenidate|amphetamine salts|ritalin|adderall/i },
  { name: 'lithium', words: /lithium/i },
  { name: 'thyroid medicines', words: /thyroxine|thyroid medicine/i },
  { name: 'antibiotics', words: /antibiotic|amoxicillin|rifampi/i },
  { name: 'allergy pills', words: /antihistamine|cetirizine|loratadine/i },
  { name: 'HIV medicines', words: /antiretroviral|\bHIV\b/ },
  { name: 'anaesthetics', words: /anaesthe|anesthe/i },
]
