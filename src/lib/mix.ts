import { overlap } from './similarity'
import type { Measurement } from './strainTerpenes'

/**
 * The terpenes that can be poured into the mixer. Their order is part of every shared link, so new ones go to the end.
 * These ten are the ones most labs test for.
 */
export const POURS = [
  'myrcene',
  'limonene',
  'beta-caryophyllene',
  'humulene',
  'linalool',
  'alpha-pinene',
  'beta-pinene',
  'terpinolene',
  'ocimene',
  'bisabolol',
] as const

/** One level from 0 to 100 per terpene of `POURS`. Only their proportions mean something. */
export type Mix = number[]

/** A tested strain as the mixer needs it. */
export interface MixStrain {
  id: string
  name: string
  n: number | null
  study: { title: string; url: string } | null
  data: Pick<Measurement, 'readings' | 'trace' | 'absent'>
}

/** From this overlap on, a mystery counts as solved. */
export const SOLVED = 0.9

const total = (mix: Mix) => mix.reduce((sum, level) => sum + level, 0)

export const isEmpty = (mix: Mix): boolean => total(mix) === 0

/** Parts of the whole, 0 to 1. All zero for an empty mix. */
export const sharesOfMix = (mix: Mix): number[] => {
  const sum = total(mix)
  return mix.map((level) => (sum > 0 ? level / sum : 0))
}

const flower = (data: MixStrain['data']): Measurement => ({ unit: '', basis: 'flower', n: null, method: null, ...data })

/** Whether the lab looked for all ten. Only then is a mystery fair: nothing poured can be unknown to it. */
export const testedForAll = ({ data: { readings, trace, absent } }: MixStrain): boolean => {
  const tested = new Set([...readings.map(({ id }) => id), ...trace, ...absent])
  return POURS.every((id) => tested.has(id))
}

/** How much of a mix and a strain is the same, by the rule every page uses. Null when it cannot be said. */
export function mixScore(mix: Mix, strain: MixStrain): number | null {
  if (isEmpty(mix)) return null
  const readings = sharesOfMix(mix).map((share, i) => ({ id: POURS[i]!, value: share, share, sd: null }))
  return overlap(flower({ readings, trace: [], absent: [] }), flower(strain.data)).score
}

export function closestTo(mix: Mix, strains: MixStrain[], limit = 4): { strain: MixStrain; score: number }[] {
  return strains
    .flatMap((strain) => {
      const score = mixScore(mix, strain)
      return score === null ? [] : [{ strain, score }]
    })
    .sort((a, b) => b.score - a.score || a.strain.name.localeCompare(b.strain.name))
    .slice(0, limit)
}

/** The strain's own proportions, with its largest terpene at 100. */
export function mixOf({ data }: MixStrain): Mix {
  const shares = POURS.map((id) => data.readings.find((reading) => reading.id === id)?.share ?? 0)
  const top = Math.max(...shares)
  // One decimal, so that every share reads the same here as on the strain's own page.
  return shares.map((share) => Math.round((share / top) * 1000) / 10)
}

/** "98%" for anything that is not a full match, so 100% always means the same proportions. */
export const matchText = (score: number): string => `${score > 0.995 ? 100 : Math.min(99, Math.round(score * 100))}%`

const SEED = 420
const LARGEST_SEED = 99_999

export interface MixLink {
  mix: Mix | null
  /** Which bud: every number grows a different one. */
  seed: number
  /** A strain to start from, by id. */
  from: string | null
}

type Query = Record<string, string | string[] | undefined>
const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)

export function readMix(query: Query): MixLink {
  const levels = one(query.mix)?.split('-') ?? []
  const fits = levels.length === POURS.length && levels.every((level) => /^\d{1,3}(\.\d)?$/.test(level) && Number(level) <= 100)
  const seed = Number(one(query.bud))
  return {
    mix: fits ? levels.map(Number) : null,
    seed: Number.isInteger(seed) && seed > 0 && seed <= LARGEST_SEED ? seed : SEED,
    from: one(query.from) ?? null,
  }
}

export const writeMix = (mix: Mix, seed: number): string => `mix=${mix.join('-')}${seed === SEED ? '' : `&bud=${seed}`}`

export const anotherSeed = (): number => 1 + Math.floor(Math.random() * LARGEST_SEED)
