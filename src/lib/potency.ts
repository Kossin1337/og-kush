import type { Cannabinoids } from './types'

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

export function potencyOf(cannabinoids: Cannabinoids | null): Potency[] {
  return (['thc', 'cbd'] as const).flatMap((key) => {
    const range = cannabinoids?.[key]
    if (!range) return []
    const { min, max, unit } = range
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
export function testedText({ n, method }: Pick<Cannabinoids, 'n' | 'method'>): string {
  const count = n == null ? 'sample count not stated' : n === 1 ? '1 flower tested' : `${n} samples tested`
  return OWN_TEST.test(method ?? '') ? `${count}, tested by its grower` : count
}

/** What the figures include and how they were found, as sentences. */
export function potencyNotes(cannabinoids: Cannabinoids): string[] {
  const { thca, cbda, basis, method, n } = cannabinoids
  const acid = (
    [
      ['THCA', thca],
      ['CBDA', cbda],
    ] as const
  ).flatMap(([name, range]) => (range ? [`${name} ${figure(range.max)}${range.unit}`] : []))
  return [
    ...(n === 1 ? ['This is one flower. Another one sold under the same name can test quite differently.'] : []),
    ...(OWN_TEST.test(method ?? '') ? ['The figures come from the company that grows it, not from an independent lab.'] : []),
    ...(basis === 'total' ? ['The figures include the acid forms, which heat turns into THC and CBD.'] : []),
    ...(acid.length > 0 ? [`Listed apart: ${acid.join(', ')}.`] : []),
    ...(method ? [`Method: ${method}.`] : []),
  ]
}
