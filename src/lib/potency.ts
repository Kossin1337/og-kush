import { OTHER_TESTS, type OtherTest, REPORTED_RATIOS, ratioText } from './otherTests'
import type { Cannabinoids, Strain } from './types'

type Tested = Pick<Strain, 'id' | 'cannabinoids'>
type Key = Potency['key']

/** THC or CBD as it is shown: an amount, its unit and how much testing stands behind it. */
export interface Potency {
  key: 'thc' | 'cbd'
  name: 'THC' | 'CBD'
  /** "15.7 to 17.9%" */
  amount: string
  unit: string
  /** Highest figure, for sorting. */
  max: number
}

/** One decimal is as exact as these tests are. Smaller amounts keep their first digit. */
const figure = (value: number) => (value === 0 || value >= 0.1 ? String(Math.round(value * 10) / 10) : String(value))

/** Two figures make one range only when both count the acid as the THC it turns into. Heating the sample does that too. */
const isTotal = ({ basis, method }: Cannabinoids) => basis === 'total' || /^GC-FID/.test(method ?? '')

const others = (id: string, key: Key): OtherTest[] => (OTHER_TESTS[id] ?? []).filter(({ of }) => of === key)

/** Tests from other studies that go into the range. */
const counted = ({ id, cannabinoids }: Tested, key: Key): OtherTest[] =>
  cannabinoids?.[key] && isTotal(cannabinoids) ? others(id, key).filter(({ counts }) => counts === 'total') : []

/** THC and CBD over every study whose figures mean the same. */
export function potencyOf(strain: Tested): Potency[] {
  return (['thc', 'cbd'] as const).flatMap((key) => {
    const range = strain.cannabinoids?.[key]
    if (!range) return []
    const { unit } = range
    const more = counted(strain, key)
    const min = range.min === null ? null : Math.min(range.min, ...more.map((test) => test.min))
    const max = Math.max(range.max, ...more.map((test) => test.max))
    const sign = unit.startsWith('%') ? '%' : ''
    return {
      key,
      name: key === 'thc' ? ('THC' as const) : ('CBD' as const),
      amount:
        min === null
          ? `up to ${figure(max)}${sign}`
          : `${figure(min) === figure(max) ? '' : `${figure(min)} to `}${figure(max)}${sign}`,
      unit: sign ? unit.slice(1).trim() : unit,
      max,
    }
  })
}

const OWN_TEST = /tested by the company that grows it/i

/** How much testing a figure rests on. One flower says nothing about a whole strain, so that is always said. */
export function testedText(strain: Tested): string {
  const { n = null, method } = strain.cannabinoids ?? {}
  const more = counted(strain, 'thc')
  if (more.length > 0) {
    const samples = [n, ...more.map((test) => test.n)].reduce<number | null>(
      (sum, count) => (sum === null || count === null ? null : sum + count),
      0,
    )
    return `${samples === null ? '' : `${samples} samples in `}${more.length + 1} studies`
  }
  const count = n === null ? 'sample count not stated' : n === 1 ? '1 flower tested' : `${n} samples tested`
  return OWN_TEST.test(method ?? '') ? `${count}, tested by its grower` : count
}

/** One line of the breakdown: what a study found, and why it may not belong in the range. */
export interface TestLine {
  /** "21.9% THC" */
  amount: string
  what: string
  study: string
  url: string
  /** Only for figures that are kept out of the range. */
  why?: string
}

/** Grams of THC that a gram of THCA can turn into, from the weights of the two molecules. Same for CBD. */
const HEATED = 0.877

const spanOf = (min: number, max: number) => `${figure(min) === figure(max) ? '' : `${figure(min)} to `}${figure(max)}%`

const NAME = { thc: 'THC', cbd: 'CBD' } as const

/** Every figure behind a strain's THC and CBD: those in the range, and those that count something else. */
export function testLines(strain: Tested): { inRange: TestLine[]; apart: TestLine[] } {
  const { cannabinoids, id } = strain
  const own = cannabinoids?.thc
  const inRange = counted(strain, 'thc').map(({ min, max, what, study, url }) => ({
    amount: `${spanOf(min, max)} THC`,
    what,
    study,
    url,
  }))
  if (own && inRange.length > 0) {
    const source = cannabinoids.sources[0]!
    const n = cannabinoids.n ?? null
    inRange.unshift({
      amount: `${spanOf(own.min ?? own.max, own.max)} THC`,
      what: `in ${n === 1 ? 'one' : n === null ? 'several' : n} ${/shops/.test(cannabinoids.method ?? '') ? 'shop ' : ''}${n === 1 ? 'sample' : 'samples'}`,
      study: source.title,
      url: source.url,
    })
  }
  const apart = (['thc', 'cbd'] as const).flatMap((key) =>
    others(id, key)
      .filter((test) => !counted(strain, key).includes(test))
      .map(({ counts, min, max, what, study, url }) => ({
        amount: `${spanOf(min, max)} ${NAME[key]}${counts === 'acid' ? 'A' : ''}`,
        what,
        study,
        url,
        why:
          counts === 'acid'
            ? `That is the acid alone. Heat can turn it into ${spanOf(min * HEATED, max * HEATED)} ${NAME[key]} at most.`
            : 'We do not know if both tests counted the acid form, so they are not put in one range.',
      })),
  )
  return { inRange, apart }
}

/** THCA and CBDA of strains for which nobody published THC. */
export function acidOnly(strain: Tested): { name: string; amount: string; n: number | null }[] {
  if (strain.cannabinoids) return []
  return (['thc', 'cbd'] as const).flatMap((key) =>
    others(strain.id, key).map(({ min, max, n }) => ({ name: `${NAME[key]}A`, amount: spanOf(min, max), n })),
  )
}

/** True for a research note that only repeats figures the page already breaks down. */
export const repeatsTests = (id: string, sentence: string): boolean =>
  id in OTHER_TESTS && /\d(%| mg\/g) (THC|CBD)|held \d[\d.]*%/.test(sentence) && !/found \w+ ahead/.test(sentence)

/** What a source says about CBD against THC, for strains without a figure of their own. */
export const ratioOf = (id: string) => {
  const ratio = REPORTED_RATIOS[id]
  return ratio ? { ...ratio, text: ratioText(ratio) } : null
}

/** True when a source gives this strain more CBD than THC, over the whole range it names. Everyone else either holds more THC or is unknown. */
export function leadsInCbd(strain: Tested): boolean {
  const ratio = ratioOf(strain.id)
  if (ratio) return ratio.cbd > 1
  const acids = others(strain.id, 'cbd').filter(({ counts }) => counts === 'acid')
  const [thc, cbd] = strain.cannabinoids ? [strain.cannabinoids.thc, strain.cannabinoids.cbd] : [others(strain.id, 'thc')[0], acids[0]]
  return Boolean(thc && cbd && (cbd.min ?? 0) > (thc.min ?? 0) && cbd.max > thc.max)
}

/** What the figures include and how they were found, as sentences. */
export function potencyNotes(strain: Tested): string[] {
  if (!strain.cannabinoids) return []
  const { thca, cbda, basis, method, n } = strain.cannabinoids
  const alone = counted(strain, 'thc').length === 0
  const acid = (
    [
      ['THCA', thca],
      ['CBDA', cbda],
    ] as const
  ).flatMap(([name, range]) => (range ? [`${name} ${figure(range.max)}${range.unit}`] : []))
  return [
    ...(n === 1 && alone ? ['This is one flower. Another one sold under the same name can test quite differently.'] : []),
    ...(OWN_TEST.test(method ?? '') ? ['The figures come from the company that grows it, not from an independent lab.'] : []),
    ...(basis === 'total' ? ['The figures include the acid forms, which heat turns into THC and CBD.'] : []),
    ...(acid.length > 0 ? [`Listed apart: ${acid.join(', ')}.`] : []),
    ...(method ? [`${alone ? 'Method' : 'Method of the first study'}: ${method}.`] : []),
  ]
}
