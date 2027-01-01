import type { CannabinoidRange, Strain, Terpene, TerpeneProfile } from './types'

export interface TerpeneWeights {
  weights: { id: string; weight: number }[]
  /** True when the source gave only an order, so weights are steps and not amounts. */
  ranked: boolean
  /** Up to three smells people report, only when there is nothing but an order. */
  smells?: string[]
}

export function terpeneWeights(strain: Strain): TerpeneWeights | null {
  const values = strain.terpeneProfile?.values
  if (values) {
    const weights = Object.entries(values)
      .filter(([, value]) => value > 0)
      .map(([id, weight]) => ({ id, weight }))
      .sort((a, b) => b.weight - a.weight || (a.id < b.id ? -1 : 1)) // same tie rule as the 3D form
    if (weights.length > 0) return { weights, ranked: false }
  }
  const order = strain.dominantTerpenes ?? []
  if (order.length === 0) return null
  return {
    weights: order.map((id, index) => ({ id, weight: order.length - index })),
    ranked: true,
    // Shown inside the open rings. A measured bloom is closed, and its petals leave no room.
    smells: (strain.aromas ?? []).slice(0, 3),
  }
}

/** Splits research notes into sentences. Needs a capital after the stop, so "4.2" and "et al. 2022" stay whole. */
const sentences = (notes: string | null): string[] => (notes ?? '').split(/(?<=[.!?])\s+(?=[A-Z])/).filter(Boolean)

const TRACE = /^Below limit of quantification[^:]*:/i
const ABSENT = /^Not detected:/i

const listedIds = (sentence: string | undefined): string[] =>
  sentence
    ?.slice(sentence.indexOf(':') + 1)
    .split(/,|\band\b/)
    .map((part) => part.trim().replace(/\.$/, ''))
    .filter((part) => /^[a-z]+(-[a-z0-9]+)*$/.test(part)) ?? []

export interface Reading {
  id: string
  value: number
  /** Part of all reported terpenes, 0 to 1. */
  share: number
  /** Spread either side of the value, in the same unit. Not every source says if it is a standard deviation. */
  sd: number | null
}

/**
 * What the numbers are a share of. Peak areas are detector signal, and a pressed extract loses the lightest terpenes,
 * so neither can be laid next to amounts measured in flower.
 */
export type Basis = 'flower' | 'signal' | 'extract'

export const basisOf = ({ unit, method }: Pick<TerpeneProfile, 'unit' | 'method'>): Basis => {
  if (/peak area/i.test(unit)) return 'signal'
  return /extract|rosin|distill|essential oil/i.test(method ?? '') ? 'extract' : 'flower'
}

export interface Measurement {
  unit: string
  basis: Basis
  n: number | null
  method: string | null
  /** Highest first, only amounts above zero. */
  readings: Reading[]
  /** Tested for, present below the amount the lab could count. */
  trace: string[]
  /** Tested for and not found. */
  absent: string[]
}

/**
 * Everything known about a measured profile. Terpenes that were tested for without a countable result are read from
 * `notes`, where the research files list them in two fixed sentences.
 */
export function measurement(strain: Strain): Measurement | null {
  const profile = strain.terpeneProfile
  const data = terpeneWeights(strain)
  if (!profile || !data || data.ranked) return null

  const total = data.weights.reduce((sum, { weight }) => sum + weight, 0)
  const noted = sentences(strain.notes)
  const zeros = Object.keys(profile.values).filter((id) => !(profile.values[id]! > 0))
  return {
    unit: profile.unit.replace(/^ug\b/, 'µg'),
    basis: basisOf(profile),
    n: profile.n,
    method: profile.method,
    readings: data.weights.map(({ id, weight }) => ({
      id,
      value: weight,
      share: weight / total,
      sd: profile.spread?.[id] ?? null,
    })),
    trace: listedIds(noted.find((s) => TRACE.test(s))),
    absent: [...new Set([...listedIds(noted.find((s) => ABSENT.test(s))), ...zeros])],
  }
}

/** What kind of number a measured profile holds, for people. */
export const BASIS_LABEL: Record<Basis, string> = {
  flower: 'Measured amounts',
  signal: 'Measured signal, not amounts',
  extract: 'Measured in an extract, not flower',
}

/** What a source says about one terpene in one strain. "Unknown" is never shown as zero. */
export type TerpeneStatus =
  | { kind: 'amount'; reading: Reading }
  | { kind: 'trace' }
  | { kind: 'absent' }
  | { kind: 'ranked'; place: number }
  | { kind: 'unknown' }

export function terpeneStatus(strain: Strain, id: string): TerpeneStatus {
  const measured = measurement(strain)
  if (measured) {
    const reading = measured.readings.find((r) => r.id === id)
    if (reading) return { kind: 'amount', reading }
    if (measured.trace.includes(id)) return { kind: 'trace' }
    if (measured.absent.includes(id)) return { kind: 'absent' }
    return { kind: 'unknown' }
  }
  const place = (strain.dominantTerpenes ?? []).indexOf(id)
  return place >= 0 ? { kind: 'ranked', place: place + 1 } : { kind: 'unknown' }
}

/** Sentences the page already shows as numbers, facts or labels. */
const SHOWN_ELSEWHERE = [TRACE, ABSENT, /^Type is .* label/i]

/** What is left of the research notes: where a ranking comes from, conflicts between sources, limits of the data. */
export const caveats = (notes: string | null): string[] =>
  sentences(notes).filter((sentence) => !SHOWN_ELSEWHERE.some((pattern) => pattern.test(sentence)))

/** For a source that says only "pinene", not which of the two types. The same words everywhere on the site. */
export const UNKNOWN_PINENE = 'Unspecified pinene'

export const terpeneLabel = (terpenes: Pick<Terpene, 'id' | 'name'>[], id: string): string => {
  if (id === 'pinene') return UNKNOWN_PINENE
  const name = terpenes.find((t) => t.id === id)?.name ?? id.replace(/-/g, ' ')
  return name.charAt(0).toUpperCase() + name.slice(1)
}

/** Aroma words of a terpene. For unspecified pinene, only the words both forms share. */
export function aromaOf(terpenes: Pick<Terpene, 'id' | 'aroma'>[], id: string): string[] {
  const words = (key: string) => terpenes.find((t) => t.id === key)?.aroma ?? []
  if (id !== 'pinene') return words(id)
  return words('alpha-pinene').filter((word) => words('beta-pinene').includes(word))
}

/** Amounts as printed in tables. Pads small numbers to one decimal, so 4 reads as 4.0 in a column with 7.1. */
export function amountFormat(readings: Reading[]): (value: number) => string {
  const largest = Math.max(0, ...readings.map(({ value }) => value))
  const pad = largest < 100 && readings.some(({ value }) => !Number.isInteger(value)) ? 1 : 0
  return (value) =>
    value.toLocaleString('en', {
      minimumFractionDigits: pad,
      maximumFractionDigits: value >= 100 ? 0 : value >= 1 ? 2 : 3,
    })
}

/** "17 to 25% by weight", "up to 6% by weight" or a single figure. */
export function cannabinoidText({ min, max, unit }: CannabinoidRange): string {
  const amount = min === null ? `up to ${max}` : min === max ? `${max}` : `${min} to ${max}`
  return `${amount}${unit.startsWith('%') ? '' : ' '}${unit}`
}

/** Whole percent. Anything that would round to nothing says so, and only a true zero prints as 0%. */
export const percentText = (share: number): string =>
  share > 0 && share < 0.005 ? 'under 1%' : `${Math.round(share * 100)}%`
