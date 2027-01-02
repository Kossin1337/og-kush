import { describe, expect, it } from 'vitest'
import {
  BIRTH,
  ACTIVE,
  CALMER,
  CENTERS,
  COUGH,
  COUGHING,
  DOCKS,
  FITS,
  GRAFTS,
  INFECTIONS,
  INJURY,
  KIDNEYS,
  LAST_TIME,
  LEVELS,
  MEASURES,
  NIGHTS,
  PENS,
  RECOVERED,
  RESTED,
  SHOTS,
  SPORES,
  STOPPED,
  TODDLERS,
  AGE,
  ALP,
  BIPOLAR,
  BOUGHT,
  CARRIER,
  FALLS,
  FINISH,
  JOINTS,
  LATE,
  LIFTED,
  LIVER,
  LIVERS,
  MOUTH,
  OLDER,
  OVERSIZED,
  QUITTERS,
  SHRINKS,
  SIGNS,
  SORE,
  STRONG,
  TEETH,
  TOBACCO,
  TOOTHACHE,
  VISITS,
  CAPSULE,
  CLASSMATES,
  EASED,
  FAILED,
  HALVED,
  ITCH,
  LAWS,
  MENOPAUSE,
  OPIOIDS,
  PATCHES,
  SEARCHED,
  SPIRALS,
  SUGAR,
  VAPOUR,
  FEWER,
  HEART,
  KNOWN,
  MINUTES,
  MISSING,
  MODEL,
  NIGHT,
  NO_TRIAL,
  NOTICED,
  ODDS,
  ROAD,
  ROAD_TEXT,
  SEIZURES,
  SHARES,
  AFTERWARDS,
  ASKED,
  ATTACKS,
  BREATHING,
  CALLS,
  COMPLICATIONS,
  CONCEIVING,
  CROHN,
  DIAGNOSED,
  EXAMINED,
  EYES,
  RECORDS,
  SPERM,
  STOPPING,
  SWERVES,
  VAPING,
} from '@/components/research/about/exhibits/data'
import { EXHIBITS } from '@/components/research/about/exhibits'
import { LOOK } from '@/components/research/about/look'
import { papers } from '@/lib/data'
import { topicPage } from '@/lib/topicPages'

const known = new Map(papers.map((paper) => [paper.id, paper]))
const entry = (...ids: string[]) =>
  ids
    .map((id) => `${known.get(id)!.title} ${known.get(id)!.finding} ${known.get(id)!.limitations}`)
    .join(' ')
    .replace(/(\d),(\d)/g, '$1$2')
const has = (text: string, number: number | string) =>
  new RegExp(`(?<![\\d.])${String(number).replace('.', '\\.')}(?![\\d]|\\.\\d)`).test(text)
const digits = (text: string) => text.match(/\d+(?:\.\d+)?/g) ?? []

describe('every number in a drawing stands in the entry it comes from', () => {
  it('driving', () => {
    const simulator = entry(ROAD[0]!.paperId)
    expect(['30', '90', '3.5', '4.5'].filter((number) => !has(simulator, number))).toEqual([])
    const car = entry(ROAD[1]!.paperId)
    expect(['40', '100', '4', '5'].filter((number) => !has(car, number))).toEqual([])
    expect([MODEL.most, MODEL.almostAll].filter((number) => !has(entry(MODEL.paperId), number))).toEqual([])
    const all = entry(...ROAD_TEXT.map(({ paperId }) => paperId))
    expect(ROAD_TEXT.flatMap(({ text }) => digits(text)).filter((number) => !has(all, number))).toEqual([])
  })
  it('depression draws every trial of the review, and none in the middle', () => {
    const { paperId, trials, across, down, hole } = NO_TRIAL
    expect(across * down - hole ** 2).toBe(trials)
    expect(entry(paperId)).toMatch(/54 trials.*No trial on depression was found/)
  })
  it('sleep', () => {
    const held = [
      ...NOTICED.map(({ paperId, text }) => ({ paperId, numbers: digits(text) })),
      { paperId: MINUTES.paperId, numbers: [...MINUTES.rows.map(({ minutes }) => String(minutes)), ...digits(MINUTES.text)] },
      { paperId: NIGHT.paperId, numbers: [String(NIGHT.points), ...digits(NIGHT.text)] },
    ]
    expect(held.flatMap(({ paperId, numbers }) => numbers.filter((number) => !has(entry(paperId), number)))).toEqual([])
  })
  it('the heart, pregnancy, sleep, psychosis, dependence and other medicines take theirs from `ranges`', () => {
    const used = [
      ...[...HEART, ...RECORDS, ...BREATHING, ...DIAGNOSED, ...CONCEIVING, ...COMPLICATIONS, ...OPIOIDS, ...VAPOUR, ...SUGAR, ...OLDER, ...LIVER, ...BIPOLAR, ...MOUTH, ...ACTIVE, ...STRONG, ...TOBACCO, ...RESTED, ...KIDNEYS, ...INFECTIONS, ...COUGHING].flatMap(({ rows }) => rows),
      ...STOPPING.groups.map(({ range }) => ({ paperId: STOPPING.paperId, range })),
      ...ODDS.names.map((_, range) => ({ paperId: ODDS.paperId, range })),
      ...SHARES.groups.map(({ range }) => ({ paperId: SHARES.paperId, range })),
      ...BIRTH.rows.map(({ range }) => ({ paperId: BIRTH.paperId, range })),
      ...LAWS,
      ...NOTICED,
      ...KNOWN.flatMap(({ medicines }) =>
        medicines.flatMap(({ bars = [] }) =>
          bars.flatMap(({ paperId, range }) => (range === undefined ? [] : { paperId, range })),
        ),
      ),
    ]
    expect(used.filter(({ paperId, range }) => !known.get(paperId)?.ranges?.[range])).toEqual([])
    const all = papers.flatMap(({ id, ranges = [] }) => ranges.map((range) => ({ id, ...range })))
    expect(all.filter(({ value, low, high }) => !(low < value && value < high))).toEqual([])
    // Nothing is held and not shown.
    expect(all.length).toBe(new Set(used.map(({ paperId, range }) => `${paperId} ${range}`)).size)
  })
  it('alcohol, glaucoma, fertility and operations', () => {
    const held: [string, (number | string)[]][] = [
      [SWERVES.paperId, SWERVES.drives.flatMap(({ name, score }) => [score, ...digits(name)])],
      ...SPERM.map(({ paperId, numbers, text }): [string, (number | string)[]] => [paperId, [...numbers, ...digits(text)]]),
      [AFTERWARDS.paperId, [AFTERWARDS.studies, ...AFTERWARDS.groups.map(({ count }) => count)]],
    ]
    expect(held.flatMap(([id, numbers]) => numbers.filter((number) => !has(entry(id), number)).map((number) => `${id}: ${number}`))).toEqual([])
    expect(AFTERWARDS.groups.reduce((sum, { count }) => sum + count, 0)).toBe(AFTERWARDS.studies)
    // Its numbers are words.
    expect(entry(EYES.paperId)).toMatch(/Nine people.*fell in all nine at first, and four of the nine reached the goal.*all nine stopped within 1 to 9 months/)
    expect(EYES.moments.map(({ count }) => count)).toEqual([9, 4, 0])
  })
  it('headache, muscle spasms, the bowel, the lungs and children', () => {
    const held: [string, number[]][] = [
      [ATTACKS.paperId, ATTACKS.rows.flatMap(({ shares }) => [...shares])],
      [ASKED.paperId, ASKED.rows.map(({ share }) => share)],
      [EXAMINED.paperId, EXAMINED.rows.map(({ drop }) => drop)],
      [CROHN.paperId, CROHN.lines.flatMap(({ from, to }) => [from, to])],
      [VAPING.paperId, [VAPING.patients, VAPING.oil, VAPING.healthy]],
      [CALLS.paperId, CALLS.years.flatMap(({ year, children }) => [year, children])],
    ]
    expect(held.flatMap(([id, numbers]) => numbers.filter((number) => !has(entry(id), number)).map((number) => `${id}: ${number}`))).toEqual([])
  })
  it('delta-8, CBN, the kidneys, infections, the brain and tolerance', () => {
    const held: [string, (number | string)[]][] = [
      [PENS.paperId, [PENS.pens, PENS.hidden, PENS.off]],
      [CENTERS.paperId, [CENTERS.cases, CENTERS.children, CENTERS.serious]],
      [TODDLERS.paperId, [TODDLERS.hemp, TODDLERS.ordinary, ...TODDLERS.cases]],
      ...NIGHTS.map(({ paperId, value, low, high }): [string, number[]] => [paperId, [value, low, high].map(Math.abs)]),
      [CALMER.paperId, [CALMER.people, CALMER.placebo, CALMER.given]],
      [FITS.paperId, [FITS.placebo, FITS.given, FITS.sick.placebo, FITS.sick.given]],
      [GRAFTS.paperId, [GRAFTS.years, 163, ...GRAFTS.rows.map(({ share }) => share)]],
      [LEVELS.paperId, [LEVELS.people, LEVELS.total]],
      [SPORES.paperId, [17, 40, ...SPORES.rows.map(({ share }) => share)]],
      [RECOVERED.paperId, [RECOVERED.people, RECOVERED.day, RECOVERED.placebo, RECOVERED.given]],
      [SHOTS.paperId, [SHOTS.each, SHOTS.without, SHOTS.given]],
      [MEASURES.paperId, [MEASURES.people, MEASURES.all, MEASURES.differ]],
      [DOCKS.paperId, [DOCKS.daily, DOCKS.others, DOCKS.fewer, DOCKS.again, DOCKS.days]],
      [INJURY.paperId, [INJURY.people, INJURY.placebo, INJURY.given]],
      [STOPPED.paperId, [STOPPED.people, 45, ...STOPPED.begins, ...STOPPED.worst, ...STOPPED.over]],
      [LAST_TIME.paperId, [LAST_TIME.people, ...LAST_TIME.rows.map(({ share }) => share)]],
      [COUGH.paperId, [COUGH.people, ...COUGH.rows.flatMap(({ before, after }) => [before, after])]],
    ]
    expect(held.flatMap(([id, numbers]) => numbers.filter((number) => !has(entry(id), number)).map((number) => `${id}: ${number}`))).toEqual([])
  })
  it('getting older, the liver, bipolar disorder, teeth, pets, sport, too much and tobacco', () => {
    const held: [string, (number | string)[]][] = [
      [FALLS.paperId, [FALLS.years, ...FALLS.rows.map(({ text }) => text)]],
      [VISITS.paperId, [VISITS.first, VISITS.last].flatMap(({ year, visits }) => [year, visits])],
      [LIVERS.paperId, [LIVERS.dose, ...LIVERS.rows.slice(1).map(({ times }) => times)]],
      [SHRINKS.paperId, ['3.46', '1.70']],
      [LIFTED.paperId, [LIFTED.people, LIFTED.placebo, LIFTED.given]],
      [TEETH.paperId, [TEETH.people, ...TEETH.rows.map(({ share }) => share)]],
      [TOOTHACHE.paperId, TOOTHACHE.lines.flatMap(({ from, to }) => [from, to])],
      [SIGNS.paperId, [SIGNS.dogs, ...SIGNS.rows.map(({ share }) => share)]],
      [ALP.paperId, [ALP.dogs, ALP.weeks, ALP.normal, ...ALP.rows.map(({ value }) => value)]],
      [CARRIER.paperId, [CARRIER.cats, CARRIER.placebo, CARRIER.given]],
      [FINISH.paperId, [FINISH.people, FINISH.minutes, FINISH.placebo, FINISH.given]],
      [SORE.paperId, [SORE.people, SORE.placebo, SORE.given]],
      [LATE.paperId, [LATE.people, ...LATE.rows.flatMap(({ amount, to, blood }) => [amount, to, blood])]],
      [OVERSIZED.paperId, [OVERSIZED.sold, OVERSIZED.visits]],
      [JOINTS.paperId, [JOINTS.asked, JOINTS.year, ...JOINTS.rows.flatMap(({ low, high }): (number | string)[] => (high ? [low, high] : [low.toFixed(1)]))]],
      [QUITTERS.paperId, [QUITTERS.people, QUITTERS.weeks, QUITTERS.without, QUITTERS.given]],
    ]
    expect(SHRINKS.rows.map(({ times }) => times)).toEqual([3.46, 1.7])
    expect(held.flatMap(([id, numbers]) => numbers.filter((number) => !has(entry(id), number)).map((number) => `${id}: ${number}`))).toEqual([])
  })
  it('movement, ADHD, the skin, vaping, diabetes and periods', () => {
    const held: [string, (number | string)[]][] = [
      ...EASED.map(({ paperId, placebo, given, text }): [string, (number | string)[]] => [paperId, [placebo, given, ...digits(text)]]),
      [CLASSMATES.paperId, [CLASSMATES.children, CLASSMATES.classmates, ...CLASSMATES.rows.flatMap(({ adhd, others }) => [adhd, others])]],
      ...LAWS.map(({ paperId, from, to }): [string, number[]] => [paperId, paperId.startsWith('shover') ? [to] : [from, to]]),
      [PATCHES.paperId, PATCHES.rows.map(({ clear }) => clear)],
      [ITCH.paperId, ITCH.lines.flatMap(({ from, to }) => [from, to])],
      [BOUGHT.paperId, [BOUGHT.asked, BOUGHT.informal, BOUGHT.shops]],
      [FAILED.paperId, FAILED.rows.flatMap(({ share, tested }) => [share, tested])],
      [AGE.paperId, [AGE.before, AGE.after]],
      [HALVED.paperId, [HALVED.women, HALVED.share]],
      [MENOPAUSE.paperId, MENOPAUSE.lines.flatMap(({ from, to }) => [from, to])],
      [SEARCHED.paperId, [SEARCHED.records, SEARCHED.fit]],
      ...[...SUGAR, ...VAPOUR, ...OPIOIDS].flatMap(({ rows }) => rows.map(({ paperId, who }): [string, string[]] => [paperId, digits(who)])),
    ]
    const notes: Record<string, string> = { 'porr-2020-diabetes-review': '450', 'kinney-2020-ketoacidosis': '' }
    expect(held.flatMap(([id, numbers]) => numbers.filter((number) => !has(`${entry(id)} ${notes[id] ?? ''}`, number)).map((number) => `${id}: ${number}`))).toEqual([])
    for (const id of SPIRALS.paperIds) expect(known.get(id)!.finding).toMatch(/^NULL RESULT.*(tremor|shaking).*did not clearly differ/i)
  })
  it('pregnancy names the studies behind each figure', () => {
    const lo = entry(BIRTH.paperId)
    const ranges = known.get(BIRTH.paperId)!.ranges!
    expect(
      BIRTH.rows.filter(({ range, studies }) => !has(lo, ranges[range]!.value) || !lo.includes(`from ${studies} studies`)),
    ).toEqual([])
  })
  it('nausea and epilepsy', () => {
    const trial = entry(CAPSULE.paperId)
    expect(
      CAPSULE.rows.flatMap(({ placebo, given }) => [placebo, given]).filter((number) => !trial.includes(`${number}%`)),
    ).toEqual([])
    const wrong = FEWER.flatMap(({ paperId, cbd, placebo }) =>
      [...cbd, placebo].filter((share) => !entry(paperId).includes(`${share}%`)).map((share) => `${paperId}: ${share}`),
    )
    expect(wrong).toEqual([])
    const dravet = entry(SEIZURES.paperId)
    expect(SEIZURES.groups.flatMap(({ before, during }) => [before, during]).filter((number) => !has(dravet, number))).toEqual([])
  })
  it('other medicines', () => {
    const words: Record<string, string> = { five: '5', thirteen: '13', twenty: '20', six: '6' }
    const spell = (source: string) =>
      Object.entries(words)
        .map(([word, number]) => (source.toLowerCase().includes(word) ? number : ''))
        .join(' ')
    // An increase of 500% is 6 times the amount, 43% more is 1.43 times.
    const from = (...ids: string[]) => {
      const source = entry(...ids)
      return `${source} ${/500%/.test(source) ? '6' : ''} ${/43%/.test(source) ? '1.43' : ''} ${spell(source)}`
    }
    const all = KNOWN.flatMap(({ medicines }) => medicines)
    const wrong = [
      ...all.flatMap(({ name, text, paperIds }) =>
        digits(text)
          .filter((number) => !has(from(...paperIds), number))
          .map((number) => `${name}: ${number}`),
      ),
      // Each bar against its own study, and its range against the same figure.
      ...all.flatMap(({ name, bars = [], paperIds }) =>
        bars.flatMap(({ times, who, paperId, range }) => [
          ...[String(times), ...digits(who)]
            .filter((number) => !has(from(paperId), number))
            .map((number) => `${name}, ${paperId}: ${number}`),
          ...(range !== undefined && known.get(paperId)!.ranges![range]!.value !== times
            ? [`${name}: range of another figure`]
            : []),
          ...(paperIds.includes(paperId) ? [] : [`${name}: ${paperId} is not named`]),
        ]),
      ),
    ]
    expect(wrong).toEqual([])
  })
})

/** The word stands in the entry, but nobody got that medicine together with cannabis. */
const NOT_TOGETHER: Record<string, string> = {
  'quint-2020-hiv-pneumonia': 'people with HIV, and nothing on their medicines',
  'abrams-2003-hiv-viral-load': 'people with HIV, and nothing on their medicines',
  'bahji-2022-hiv-veterans-viral-load': 'the amount of virus, not the level of a medicine',
  'couton-2026-hiv-cbd': 'the amount of virus, not the level of a medicine',
  'zhou-2026-metabolic-disease-uk': 'who gets diabetes',
  'farooqui-2019-liver-scarring-review': 'people with HIV, and nothing on their medicines',
  'brunet-2013-hiv-hepatitis-c-progression': 'people with HIV, and nothing on their medicines',
  'mousavi-2023-type-2-diabetes': 'who gets diabetes',
  'danielsson-2016-type-2-diabetes': 'who gets diabetes',
  'kinney-2020-ketoacidosis': 'people with diabetes, and nothing on their medicines',
  'porr-2020-diabetes-review': 'people with diabetes, and nothing on their medicines',
  'smith-2025-thcv-weight': 'people without diabetes',
  'mejia-gomez-2021-menopause-review': 'women with HIV, and no word on their medicines',
  'jadoon-2016-type-2-diabetes': 'people with diabetes, and no word on their medicines',
  'pini-2012-nabilone-overuse-headache': 'nabilone against ibuprofen, one after the other',
  'kim-2014-camphene-liver': 'mice, and signals of insulin in the body',
  'heger-mahn-2014-silexan-pill': 'lavender oil with the pill, no cannabis',
  'matthys-2000-terpenes-bronchitis': 'terpenes against an antibiotic, no cannabis',
  'meister-1999-terpenes-chronic-bronchitis': 'how many needed antibiotics, no cannabis',
  'lutge-2013-cochrane-hiv': 'people with HIV, and no word on their medicines',
}

it('names as missing only medicines that no paper is about, and says so where a search finds it', () => {
  const held = MISSING.flatMap(({ name, words }) =>
    papers.filter((paper) => !NOT_TOGETHER[paper.id] && words.test(`${paper.title} ${paper.finding} ${paper.plain}`)).map(({ id }) => `${name}: ${id}`),
  )
  expect(held).toEqual([])
  const gaps = topicPage('other-medicines')!
    .gaps.map((line) => ('note' in line ? line.note : line.text))
    .join(' ')
  expect(MISSING.filter(({ name }) => !gaps.includes(name)).map(({ name }) => name)).toEqual([])
})

it('shows only papers that the page itself explains', () => {
  const used: Record<string, string[]> = {
    driving: [...ROAD.map(({ paperId }) => paperId), MODEL.paperId],
    depression: [NO_TRIAL.paperId],
    sleep: [...NOTICED, MINUTES, NIGHT].map(({ paperId }) => paperId),
    pregnancy: [BIRTH.paperId],
    heart: HEART.flatMap(({ rows }) => rows.map(({ paperId }) => paperId)),
    nausea: [CAPSULE.paperId],
    epilepsy: [SEIZURES, ...FEWER].map(({ paperId }) => paperId),
    psychosis: [ODDS.paperId],
    dependence: [SHARES.paperId, STOPPING.paperId],
    headache: [ATTACKS.paperId],
    'muscle-spasms': [ASKED.paperId, EXAMINED.paperId],
    gut: [CROHN.paperId, ...RECORDS.flatMap(({ rows }) => rows.map(({ paperId }) => paperId))],
    lungs: [VAPING.paperId, ...BREATHING.flatMap(({ rows }) => rows.map(({ paperId }) => paperId))],
    'children-at-home': [CALLS.paperId],
    alcohol: [SWERVES.paperId],
    glaucoma: [EYES.paperId],
    dementia: DIAGNOSED.flatMap(({ rows }) => rows.map(({ paperId }) => paperId)),
    fertility: [...SPERM.map(({ paperId }) => paperId), ...CONCEIVING.flatMap(({ rows }) => rows.map(({ paperId }) => paperId))],
    surgery: [AFTERWARDS.paperId, ...COMPLICATIONS.flatMap(({ rows }) => rows.map(({ paperId }) => paperId))],
    movement: [...SPIRALS.paperIds, ...EASED.map(({ paperId }) => paperId)],
    adhd: [CLASSMATES.paperId],
    opioids: [...LAWS, ...OPIOIDS.flatMap(({ rows }) => rows)].map(({ paperId }) => paperId),
    skin: [PATCHES.paperId, ITCH.paperId],
    vaping: [BOUGHT.paperId, ...VAPOUR.flatMap(({ rows }) => rows.map(({ paperId }) => paperId))],
    diabetes: [AGE.paperId, ...SUGAR.flatMap(({ rows }) => rows.map(({ paperId }) => paperId))],
    periods: [HALVED.paperId, MENOPAUSE.paperId, SEARCHED.paperId],
    'older-people': [FALLS.paperId, VISITS.paperId, ...OLDER.flatMap(({ rows }) => rows.map(({ paperId }) => paperId))],
    liver: [LIVERS.paperId, ...LIVER.flatMap(({ rows }) => rows.map(({ paperId }) => paperId))],
    bipolar: [SHRINKS.paperId, LIFTED.paperId, ...BIPOLAR.flatMap(({ rows }) => rows.map(({ paperId }) => paperId))],
    mouth: [TEETH.paperId, TOOTHACHE.paperId, ...MOUTH.flatMap(({ rows }) => rows.map(({ paperId }) => paperId))],
    pets: [SIGNS.paperId, ALP.paperId, CARRIER.paperId],
    exercise: [FINISH.paperId, SORE.paperId, ...ACTIVE.flatMap(({ rows }) => rows.map(({ paperId }) => paperId))],
    'too-much': [LATE.paperId, OVERSIZED.paperId, ...STRONG.flatMap(({ rows }) => rows.map(({ paperId }) => paperId))],
    tobacco: [JOINTS.paperId, QUITTERS.paperId, ...TOBACCO.flatMap(({ rows }) => rows.map(({ paperId }) => paperId))],
    'new-cannabinoids': [PENS, CENTERS, TODDLERS].map(({ paperId }) => paperId),
    'cbn-cbg': [...NIGHTS.map(({ paperId }) => paperId), CALMER.paperId, FITS.paperId, ...RESTED.flatMap(({ rows }) => rows.map(({ paperId }) => paperId))],
    kidneys: [GRAFTS.paperId, LEVELS.paperId, ...KIDNEYS.flatMap(({ rows }) => rows.map(({ paperId }) => paperId))],
    infections: [SPORES.paperId, RECOVERED.paperId, SHOTS.paperId, ...INFECTIONS.flatMap(({ rows }) => rows.map(({ paperId }) => paperId))],
    brain: [MEASURES, DOCKS, INJURY].map(({ paperId }) => paperId),
    tolerance: [STOPPED, LAST_TIME, COUGH].map(({ paperId }) => paperId),
    'other-medicines': KNOWN.flatMap(({ medicines }) => medicines.flatMap(({ paperIds }) => paperIds)),
  }
  for (const [slug, ids] of Object.entries(used)) {
    const page = topicPage(slug)!
    // On the page about pets the animals are the patients.
    // A laboratory that tested products can be drawn too.
    const products = page.lab.filter(({ id }) => known.get(id)!.evidenceLevel === 'chemistry')
    const people = (page.patients ? page.lab : [...page.people, ...products]).map(({ id }) => id)
    expect([slug, ids.filter((id) => !people.includes(id))]).toEqual([slug, []])
  }
  expect(Object.keys(EXHIBITS).sort()).toEqual(Object.keys(used).sort())
  expect(
    Object.entries(LOOK)
      .filter(([, { arrangement }]) => arrangement === 'own')
      .map(([slug]) => slug)
      .sort(),
  ).toEqual(Object.keys(used).sort())
})
