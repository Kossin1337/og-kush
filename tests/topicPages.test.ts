import { describe, expect, it } from 'vitest'
import { papers } from '@/lib/data'
import { LOOK } from '@/components/research/about/look'
import { WHO } from '@/components/research/about/who'
import { subjectOf } from '@/lib/paperFilters'
import { substanceOf } from '@/lib/paperSubstance'
import { ADDED_UP, isCited, TOOK_PART, TOPIC_PAGES, UNTREATED, USERS_UNKNOWN } from '@/lib/topicPages'

const known = new Map(papers.map((paper) => [paper.id, paper]))
const entryText = (id: string) => {
  const paper = known.get(id)
  return `${paper?.title} ${paper?.finding} ${paper?.limitations} ${paper?.year}`
}
const digits = (text: string) => text.replace(/(\d),(\d)/g, '$1$2').match(/\d+(?:\.\d+)?/g) ?? []
const WORDS: Record<string, string> = { 'one woman': '1', three: '3', five: '5', seven: '7' }

describe.each(TOPIC_PAGES.map((page) => [page.slug, page] as const))('topic %s', (slug, page) => {
  const studies = [...page.people, ...page.lab]
  const cited = [...page.answer, ...page.gaps, ...page.safety].filter(isCited)

  it('names papers in the library, each once per list', () => {
    const ids = [...studies.map(({ id }) => id), ...cited.flatMap(({ cites }) => cites)]
    expect(ids.filter((id) => !known.has(id))).toEqual([])
    expect(new Set(studies.map(({ id }) => id)).size).toBe(studies.length)
    expect(studies.length).toBeGreaterThanOrEqual(2)
  })
  it('keeps people apart from animals and cells', () => {
    expect(page.people.filter(({ id }) => subjectOf(known.get(id)!) !== 'people').map(({ id }) => id)).toEqual([])
    expect(page.lab.filter(({ id }) => subjectOf(known.get(id)!) === 'people').map(({ id }) => id)).toEqual([])
  })
  it('repeats only numbers that stand in the papers', () => {
    const lines = [...studies.map(({ id, text }) => ({ text, cites: [id] })), ...cited]
    const wrong = lines.flatMap(({ text, cites }) => {
      const have = new Set(digits(cites.map(entryText).join(' ')))
      return digits(text)
        .filter((number) => !have.has(number))
        .map((number) => `${number} in "${text}"`)
    })
    expect(wrong).toEqual([])
  })
  it('has no numbers in notes without a source', () => {
    expect([...page.answer, ...page.gaps].flatMap((line) => (!isCited(line) && /\d/.test(line.note) ? line.note : []))).toEqual(
      [],
    )
  })
  it('gives no advice, no dose to take and no strain', () => {
    const text = [...studies.map((study) => study.text), ...cited.map((line) => line.text)].join(' ')
    expect(text).not.toMatch(/\b(you should|try |we recommend|best strain|indica|sativa)\b/i)
  })
  it('leads to other topics', () => {
    expect(page.next.filter((next) => next === slug || !TOPIC_PAGES.some((other) => other.slug === next))).toEqual([])
  })
})

describe('participants', () => {
  it('has a number for every study in people it can, and only for those', () => {
    const used = new Set(TOPIC_PAGES.flatMap(({ people }) => people.map(({ id }) => id)))
    expect(Object.keys(TOOK_PART).filter((id) => !used.has(id))).toEqual([])
    expect([...used].filter((id) => !TOOK_PART[id])).toEqual([
      // States, visits, calls and cases were counted, not people, or the summary gives no number.
      'bachhuber-2014-medical-laws-deaths',
      'shover-2019-laws-deaths-reversed',
      'woelk-2010-silexan-lorazepam',
      'swartz-2025-vomiting-emergency-trend',
      'andersen-2006-bisabolol-skin',
      'glickman-2024-bowel-disease-outcomes',
      'cury-2025-low-dose-alzheimer',
      'dubois-2015-alcohol-cannabis-crash',
      'sobotka-2021-cirrhosis-hospital',
      'braun-2024-asco-guideline',
      'rein-2024-kidneys-after-hospital',
      'grutman-2025-teenagers-urinary',
      'miranda-2026-thc-thinking',
      'leung-2020-cud',
      'colizzi-2018-tolerance-review',
      'stall-2024-older-poisonings-edibles',
      'han-2023-california-older-visits',
      'monte-2019-edibles-emergency',
      'miro-2026-emergency-europe',
      'burgess-2024-delta-8-poison-centers',
      'weigel-2026-hemp-thc-children',
      'cecrle-2025-hhc-poisonings',
      'haghdoost-2026-cbn-high-review',
      'najman-2023-lungs-both',
      'baumeister-2022-genes-gum-disease',
      'gallagher-2024-head-neck-cancer',
      'igwe-2024-covid-hospital-deaths',
      'baldwin-1997-lung-defence-cells',
      'vaughn-2021-antidepressants-thc',
    ])
  })
  it('says in whom for every one of them, with numbers from the entry', () => {
    const used = new Set(TOPIC_PAGES.flatMap(({ people }) => people.map(({ id }) => id)))
    expect([...used].filter((id) => !WHO[id])).toEqual([])
    expect(Object.keys(WHO).filter((id) => !used.has(id))).toEqual([])
    const wrong = Object.entries(WHO).flatMap(([id, text]) =>
      digits(text)
        .filter((number) => !new Set(digits(entryText(id))).has(number))
        .map((number) => `${id}: ${number}`),
    )
    expect(wrong).toEqual([])
  })
  it('takes them from the entry', () => {
    const wrong = Object.entries(TOOK_PART).flatMap(([id, { count }]) => {
      const text = entryText(id)
      const have = new Set([
        ...digits(text),
        ...Object.entries(WORDS).flatMap(([word, number]) => (text.toLowerCase().includes(word) ? number : [])),
      ])
      const parts = ADDED_UP[id] ?? [count]
      return parts.reduce((sum, part) => sum + part, 0) === count && parts.every((part) => have.has(String(part)))
        ? []
        : [`${id}: ${count}`]
    })
    expect(wrong).toEqual([])
  })
})

describe('who looks treated', () => {
  const crowds = TOPIC_PAGES.filter(({ slug }) => LOOK[slug]!.arrangement !== 'own')
  const drawn = [...new Set(crowds.flatMap(({ people }) => people.filter(({ beside }) => !beside).map(({ id }) => id)))]
  it('takes the number on placebo from the entry, or from the whole without the rest', () => {
    const wrong = Object.entries(UNTREATED).filter(([id, group]) => {
      if (!group) return false
      const have: string[] = digits(entryText(id))
      return group.rest === undefined
        ? !have.includes(String(group.count))
        : !have.includes(String(group.rest)) || group.count + group.rest !== TOOK_PART[id]!.count
    })
    expect(wrong).toEqual([])
    expect([...Object.keys(UNTREATED), ...USERS_UNKNOWN].filter((id) => !drawn.includes(id))).toEqual([])
  })
  it('has looked at every trial with placebo, and every one drawn with its people', () => {
    /** Everyone took everything in turn, or nobody got placebo. Or the page draws one sheet. */
    const NONE = [
      'pinene-thc-2025-memory',
      'woelk-2010-silexan-lorazepam',
      'suraev-2026-thc-cbd-sleep',
      'spindle-2024-limonene-thc',
      'gilman-2022-card-trial',
      'ricci-2022-geraniol-ibs',
      'schuster-2026-acute-migraine',
      'jetly-2015-nabilone-nightmares',
      'chesney-2025-cbd-before-cannabis',
      'trauner-2026-autism-boys',
      'kliuk-ben-bassat-2023-dialysis-pain',
      'cuttler-2024-cbg-anxiety',
      'parrella-2026-autism-cbd',
    ]
    const trials = drawn.filter((id) => known.get(id)!.evidenceLevel === 'rct' && !(id in UNTREATED))
    expect(trials.filter((id) => !NONE.includes(id))).toEqual([])
  })
  it('names the outcome of every paper that counted something else than the topic', () => {
    const silent = TOPIC_PAGES.flatMap(({ slug, people }) =>
      people
        .filter(({ id, beside }) => beside && !known.get(id)!.outcomes?.some(({ topic, about }) => topic === slug && about))
        .map(({ id }) => id),
    )
    expect(silent).toEqual([])
    // Only crowd pages set them apart.
    expect(
      TOPIC_PAGES.filter(({ slug, people }) => LOOK[slug]!.arrangement === 'own' && people.some(({ beside }) => beside)),
    ).toEqual([])
  })
})

/** Reviews whose whole size stands behind the result we quote, or that are drawn as one sheet. */
const WHOLE_REVIEW = [
  'xu-2023-brain-chemistry-review',
  'abo-youssef-2017-bladder-ms-review',
  'colizzi-2018-tolerance-review',
  'french-2019-tuberculosis-review',
  'docter-2020-cannabis-sport-review',
  'bezuglov-2024-cbd-performance-review',
  'lo-2023-cbd-liver-review',
  'farooqui-2019-liver-scarring-review',
  'jordan-walter-2021-thinking-review',
  'bartoli-2019-suicide-attempts',
  'velayudhan-2024-side-effects-older',
  'velayudhan-2021-safety-over-50',
  'schoeler-2024-psychosis-like-symptoms',
  'rittiphairoj-2025-strong-products',
  'crippa-2012-acute-effects-medicines',
  'yimer-2024-which-comes-first',
  'costa-2027-quitting-tobacco-review',
  'noori-2021-opioid-dose-review',
  'costa-2024-cannabis-opioid-treatment',
  'fink-2026-cannabis-laws-opioids',
  'lee-2018-plant-oils-period-pain',
  'mejia-gomez-2021-menopause-review',
  'sermsaksasithorn-2025-skin-review',
  'froude-2024-adhd-use-disorder',
  'cawkwell-2021-adhd-youth',
  'scott-2018-thinking-young-people',
  'mousavi-2023-type-2-diabetes',
  'schoeler-2016-continued-use-psychosis',
  'chesney-2025-withdrawal-psychosis',
  'marchi-2026-cbd-psychosis-meta',
  'di-francesco-2026-cbd-schizophrenia-meta',
  'asbridge-2012-collision',
  'braun-2024-asco-guideline',
  'dold-2023-silexan-meta',
  'donelli-2019-lavender-meta',
  'guo-2020-aromatherapy-surgery-meta',
  'han-2024-cbd-anxiety',
  'leung-2020-cud',
  'rogeberg-2016-crash-risk',
  'shen-2026-lavender-sleep-meta',
  'zhang-2015-cannabis-lung-cancer',
]

it('never draws a whole review behind a result that rests on part of it', () => {
  const unchecked = TOPIC_PAGES.flatMap(({ slug, people }) =>
    people
      .map(({ id }) => known.get(id)!)
      .filter(({ evidenceLevel }) => /review/.test(evidenceLevel))
      .filter(({ id, outcomes }) => !WHOLE_REVIEW.includes(id) && !outcomes?.some(({ topic }) => topic === slug))
      .map(({ id }) => `${slug}: ${id}`),
  )
  expect(unchecked).toEqual([])
})

/** Tagged with the topic, but the entry holds no result on it. */
const LEFT_OUT: Record<string, string> = {
  'ikei-2016-pinene-hrv': 'measured the heart, not anxiety',
  'mccartney-2021-impairment': 'the entry gives driving skills, not memory',
  'lavigne-2021-cannabimimetic': 'the entry does not give pain on its own',
  'kasper-2016-silexan-anxiety-depression': 'on the page about depression',
  'kasper-2015-silexan-restlessness': 'one more trial of an oil that the page shows through a review',
  'kasper-2010-silexan-anxiety-sleep': 'one more trial of an oil that the page shows through a review',
  // These have a page of their own.
  'bonn-miller-2024-cbn-sleep': 'on the page about CBN and CBG',
  'saleska-2024-cbn-cbc-sleep': 'on the page about CBN and CBG',
  'emerson-2026-cbg-veterans-sleep': 'on the page about CBN and CBG',
  'satybaldiyeva-2025-new-cannabinoids-us': 'on the page about CBN and CBG',
  'russo-2022-cbg-users-survey': 'on the page about CBN and CBG',
  'budney-2003-withdrawal-days': 'on the page about tolerance and breaks',
  'baumer-2023-teen-sleep-after-stopping': 'on the page about tolerance and breaks',
  'mcclure-2024-cutting-down': 'on the page about tolerance and breaks',
  'coughlin-2021-withdrawal-two-years': 'on the page about tolerance and breaks',
  'cooke-2021-teen-mood-after-stopping': 'on the page about tolerance and breaks',
  'schuster-2025-teen-thinking-after-stopping': 'on the page about tolerance and breaks',
  'gorelick-2013-thc-around-the-clock': 'on the page about tolerance and breaks',
  'amalraj-2020-bcp-muscle-soreness': 'on the page about sport and exercise',
  'gowin-2025-memory-task-scan': 'on the page about the brain',
  'burdinski-2024-medical-card-scans': 'on the page about the brain',
  'zamarripa-2025-delta-8-eaten': 'on the page about delta-8 and HHC',
  'spindle-2025-delta-8-vaped': 'on the page about delta-8 and HHC',
  'hofert-2025-hhc-dosing': 'on the page about delta-8 and HHC',
  'gisch-2026-cbd-defence-cells': 'on the page about infections',
  'dreher-2025-plant-oil-capsules-covid': 'measured coughing with COVID-19, not inflammation',
  'pichavant-2025-beta-pinene-ozone-mice': 'about what forms in the air with ozone, not about the terpene',
  'cuttler-2024-cbg-anxiety': 'on the page about anxiety, its words remembered are a side result',
  'spindle-2021-eaten-vaped-thc': 'on the page about taking too much',
  'monte-2019-edibles-emergency': 'on the page about taking too much',
  'miro-2026-emergency-europe': 'on the page about taking too much',
  'schoeler-2024-psychosis-like-symptoms': 'on the page about taking too much',
  'schoeler-2022-psychotic-emergency': 'on the page about taking too much',
  'rittiphairoj-2025-strong-products': 'on the page about taking too much',
  'bidwell-2020-concentrates': 'on the page about taking too much',
  'crippa-2012-acute-effects-medicines': 'on the page about taking too much',
  'rock-2022-deaths-england': 'on the page about taking too much',
  'patikorn-2023-dogs-joint-pain-review': 'on the page about dogs and cats',
  'talsma-2024-dogs-mobility-cbd': 'on the page about dogs and cats',
  'mulder-2025-cats-joint-pain-cbd': 'on the page about dogs and cats',
  'flint-2024-dogs-car-stress-cbd': 'on the page about dogs and cats',
  'weller-2024-cats-carrier-cbd': 'on the page about dogs and cats',
  'morris-2020-dogs-noise-cbd': 'on the page about dogs and cats',
  'loewinger-2022-dogs-itch-cbd': 'on the page about dogs and cats',
  'chrepa-2024-cbd-toothache': 'on the page about teeth and gums',
  'jirasek-2024-cbd-gum-gel': 'on the page about teeth and gums',
  'umpreecha-2023-cbd-mouth-ulcers': 'on the page about teeth and gums',
  'kasper-2020-rugby-cbd-survey': 'on the page about sport and exercise',
  'stauffer-2026-cbd-muscle-injury': 'on the page about sport and exercise',
  'crossland-2022-cbd-women-athletes': 'on the page about sport and exercise',
  'sznitman-2025-thinking-over-60': 'on the page about getting older',
  'di-ciano-2026-thinking-after-smoking': 'on the page about getting older',
  'hindocha-2017-joint-with-tobacco': 'on the page about tobacco',
  'miranda-2026-thc-thinking': 'on the page about bipolar disorder',
  'jordan-walter-2021-thinking-review': 'on the page about bipolar disorder',
  'kubota-2026-parkinson-pain-oil': 'on the page about movement',
  'slawek-2026-opioid-prescriptions': 'on the page about opioids',
  'campbell-2018-four-years-opioids': 'on the page about opioids',
  'schrader-2021-epidermolysis-bullosa-survey': 'on the page about the skin',
  'anelli-2026-cbd-endometriosis': 'on the page about periods',
  'ahmed-2026-endometriosis-registry': 'on the page about periods',
  'lee-2018-plant-oils-period-pain': 'on the page about periods',
  'escudero-lara-2020-thc-endometriosis-mice': 'on the page about periods',
  'cawkwell-2021-adhd-youth': 'on the page about ADHD',
  'sermsaksasithorn-2025-skin-review': 'on the page about the skin',
  'gao-2022-cbd-aspartame-eczema': 'on the page about the skin',
  'roongpisuthipong-2026-cbd-oil-psoriasis': 'on the page about the skin',
  'bosnjak-kuharic-2021-cochrane-dementia': 'on the page about dementia',
  'cury-2025-low-dose-alzheimer': 'on the page about dementia',
  'ishrat-2026-dementia-risk': 'on the page about dementia',
  'myran-2025-cannabis-hospital-dementia': 'on the page about dementia',
  'ding-2026-memory-complaints-women': 'on the page about dementia',
  'dubois-2015-alcohol-cannabis-crash': 'on the page about alcohol',
  'hartman-2015-cannabis-alcohol-weaving': 'on the page about alcohol',
  'goel-2020-surgery-heart-attack': 'on the page about operations',
  'king-2026-pain-after-surgery': 'on the page about operations',
  'yee-2026-cancer-surgery': 'on the page about operations',
  'beaulieu-2006-nabilone-after-surgery': 'on the page about operations',
  'andre-2024-entourage-review': 'about the entourage effect, the entry gives no result on pain',
}

describe('cannabis and terpenes apart', () => {
  it('has a look for every topic', () => {
    expect(Object.keys(LOOK).sort()).toEqual(TOPIC_PAGES.map(({ slug }) => slug).sort())
  })
  it('says in the answer itself when it leans on a terpene alone', () => {
    const silent = TOPIC_PAGES.flatMap(({ slug, answer }) =>
      answer
        .filter(isCited)
        .filter(({ cites }) => cites.every((id) => substanceOf({ id }) === 'terpene'))
        .filter(({ text }) => !/terpene|eucalyptol|lavender|oil/i.test(text))
        .map(({ text }) => `${slug}: ${text}`),
    )
    expect(silent).toEqual([])
  })
})

it('leaves out no paper that the library files under the same topic', () => {
  const missing = TOPIC_PAGES.flatMap(({ slug, people, lab }) =>
    papers
      .filter((paper) => paper.topics?.includes(slug as never) && !LEFT_OUT[paper.id])
      .filter(({ id }) => ![...people, ...lab].some((study) => study.id === id))
      .map(({ id }) => `${slug}: ${id}`),
  )
  expect(missing).toEqual([])
})
