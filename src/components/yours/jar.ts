import { overlap } from '@/lib/similarity'
import type { Measurement } from '@/lib/strainTerpenes'
import { type Part, UNLISTED } from './profile'
import { TERPENE_COLORS } from '@/lib/terpeneColors'

/**
 * A JAR THAT A VISITOR READS OFF A LABEL
 *
 * It lives in the address of the page and nowhere else: `?name=My+jar&unit=mgg&myrcene=5.2&limonene=3.1`.
 * Everything that comes from there is checked here before it is shown or drawn.
 *
 * A terpene that is missing was not entered, so nothing is known about it. An amount of 0 means that the lab looked and
 * found none, or too little to count. `total` is the sum that the label gives for all terpenes, which can be more than the
 * sum of those it lists. The comparison treats the two differently, like the one between strains.
 */
export const UNITS = ['percent', 'mgg'] as const
export type Unit = (typeof UNITS)[number]

/** How many of each unit make one percent of the weight. */
const PER_PERCENT: Record<Unit, number> = { percent: 1, mgg: 10 }
export const UNIT_LABEL: Record<Unit, string> = { percent: '%', mgg: 'mg/g' }
export const UNIT_SPOKEN: Record<Unit, string> = { percent: 'percent by weight', mgg: 'milligrams per gram' }

export const NAME_LENGTH = 48
/** What the display font for pictures can write. */
export const SHARE_LETTERS = /^[A-Za-z0-9 .,'’&#()-]+$/

export interface Jar {
  name: string
  unit: Unit
  /** By terpene id, in `unit`. */
  amounts: Record<string, number>
  /** What the label gives as the sum of all terpenes, in `unit`. */
  total: number | null
}

export const EMPTY_JAR: Jar = { name: '', unit: 'percent', amounts: {}, total: null }

export const JAR_TERPENES = Object.keys(TERPENE_COLORS)

const most = (unit: Unit) => 100 * PER_PERCENT[unit]

/** A number that can be an amount, with three decimals at most. Null for anything else. */
export function toAmount(text: string, unit: Unit): number | null {
  const trimmed = text.trim().replace(',', '.')
  if (!/^(\d{1,4}(\.\d{0,6})?|\.\d{1,6})$/.test(trimmed)) return null
  const value = Number(trimmed)
  return value <= most(unit) ? round(value) : null
}

const round = (value: number) => Math.round(value * 1000) / 1000

/** One short line of letters, digits and plain punctuation in any script. No control, direction or invisible characters. */
export function cleanName(text: string): string {
  const plain = text
    .normalize('NFC')
    .replace(/[^\p{L}\p{M}\p{N} .,'’&#+()/-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trimStart()
  const letters = [...plain]
  const cut = letters.slice(0, NAME_LENGTH).join('')
  // One letter too many was typed and is left out. A longer text was pasted and ends with its last whole word.
  const end = letters.length > NAME_LENGTH + 1 && letters[NAME_LENGTH] !== ' ' ? cut.lastIndexOf(' ') : -1
  return end > 0 ? cut.slice(0, end) : cut
}

type Query = Record<string, string | string[] | undefined>

/** Reads a jar from an address. Leaves out whatever is not a jar. */
export function readJar(query: Query): Jar {
  const one = (key: string) => {
    const value = query[key]
    return (Array.isArray(value) ? value[0] : value) ?? ''
  }
  const unit: Unit = one('unit') === 'mgg' ? 'mgg' : 'percent'
  const amounts: Record<string, number> = {}
  for (const id of JAR_TERPENES) {
    const value = toAmount(one(id), unit)
    if (value !== null) amounts[id] = value
  }
  return { name: cleanName(one('name')).trim(), unit, amounts, total: toAmount(one('total'), unit) || null }
}

export function writeJar({ name, unit, amounts, total }: Jar): string {
  const query = new URLSearchParams()
  if (name.trim()) query.set('name', name.trim())
  const entered = JAR_TERPENES.filter((id) => amounts[id] !== undefined)
  if (unit !== 'percent' && (entered.length > 0 || total !== null)) query.set('unit', unit)
  if (total !== null) query.set('total', String(total))
  for (const id of entered) query.set(id, String(amounts[id]))
  return query.toString()
}

/** The same jar in the other unit. */
export function inUnit(jar: Jar, unit: Unit): Jar {
  const factor = PER_PERCENT[unit] / PER_PERCENT[jar.unit]
  return {
    ...jar,
    unit,
    total: jar.total === null ? null : round(jar.total * factor),
    amounts: Object.fromEntries(Object.entries(jar.amounts).map(([id, value]) => [id, round(value * factor)])),
  }
}

/** The sum of what was entered. */
export const totalOf = ({ amounts }: Pick<Jar, 'amounts'>) =>
  round(Object.values(amounts).reduce((sum, value) => sum + value, 0))

/** What was found, largest first, as parts of everything that was entered. */
export function sharesOf({ amounts }: Jar): { id: string; share: number }[] {
  const found = Object.entries(amounts).filter(([, value]) => value > 0)
  const total = found.reduce((sum, [, value]) => sum + value, 0)
  return found
    .map(([id, value]) => ({ id, share: value / total }))
    .sort((a, b) => b.share - a.share || (a.id < b.id ? -1 : 1))
}

/** Labels round, so a total this close to the sum of its terpenes leaves nothing out. */
const ROUNDING = 0.015

/** How much of the label's total is on none of the terpenes, in the unit of the jar. */
export function unlistedOf(jar: Jar): number {
  const sum = totalOf(jar)
  return jar.total !== null && jar.total > sum * (1 + ROUNDING) ? round(jar.total - sum) : 0
}

/** The label contradicts itself, or a number was mistyped. */
export const totalTooSmall = (jar: Jar) => jar.total !== null && jar.total < totalOf(jar) * (1 - ROUNDING)

/** What was found, largest first, as parts of the label's total, and last what is not listed. */
export function profileOf(jar: Jar): Part[] {
  const shares = sharesOf(jar)
  const missing = unlistedOf(jar)
  if (missing === 0 || shares.length === 0) return shares
  const part = totalOf(jar) / (totalOf(jar) + missing)
  return [...shares.map(({ id, share }) => ({ id, share: share * part })), { id: UNLISTED, share: 1 - part }]
}

export function jarMeasurement(jar: Jar): Measurement | null {
  const shares = sharesOf(jar)
  if (shares.length === 0) return null
  return measured(
    shares.map(({ id, share }) => [id, jar.amounts[id]!, share]),
    Object.keys(jar.amounts).filter((id) => jar.amounts[id] === 0),
  )
}

const measured = (found: [string, number, number][], absent: string[]): Measurement => ({
  unit: '%',
  basis: 'flower',
  n: null,
  method: null,
  readings: found.map(([id, value, share]) => ({ id, value, share, sd: null })),
  trace: [],
  absent,
})

/** A strain with amounts measured in flower, as small as it can be sent. */
export interface LabStrain {
  id: string
  name: string
  samples: number | null
  /** Percent of weight by terpene, largest first. */
  percent: Record<string, number>
  /** Tested for, not found or too little to count. */
  zero: string[]
}

export interface Near {
  strain: LabStrain
  score: number
  /** The common part of both profiles, largest first. Adds up to `score`. */
  common: { id: string; part: number }[]
  /** How much of what was entered this comparison rests on, 0 to 1. */
  covered: number
  /** Entered, but this strain's lab did not say whether it looked for them. */
  leftOut: string[]
}

/** Every strain that can be compared, most overlap first. The score is the one from similarity.ts. */
export function nearest(jar: Jar, strains: readonly LabStrain[]): Near[] {
  const mine = jarMeasurement(jar)
  if (!mine) return []
  return strains
    .flatMap((strain): Near[] => {
      const total = Object.values(strain.percent).reduce((sum, value) => sum + value, 0)
      const theirs = measured(
        Object.entries(strain.percent).map(([id, value]) => [id, value, value / total]),
        strain.zero,
      )
      const result = overlap(mine, theirs)
      if (result.score === null) return []
      const { score, shared } = result
      const share = (from: Measurement, id: string) => from.readings.find((reading) => reading.id === id)?.share ?? 0
      const sum = (from: Measurement) => shared.reduce((all, id) => all + share(from, id), 0)
      const [covered, coveredTheirs] = [sum(mine), sum(theirs)]
      const common = shared
        .map((id) => ({ id, part: Math.min(share(mine, id) / covered, share(theirs, id) / coveredTheirs) }))
        .filter(({ part }) => part > 0)
        .sort((a, b) => b.part - a.part)
      return [
        {
          strain,
          score,
          common,
          covered,
          leftOut: mine.readings.map(({ id }) => id).filter((id) => !shared.includes(id)),
        },
      ]
    })
    .sort((a, b) => b.score - a.score || a.strain.name.localeCompare(b.strain.name, 'en'))
}

/** Where a jar hangs between the strains it overlaps with most. The closest ones pull much harder than the others. */
export function placeBetween(
  near: readonly Near[],
  at: Record<string, readonly [number, number]>,
): [number, number] | null {
  let [x, y, total] = [0, 0, 0]
  for (const { strain, score } of near.slice(0, 5)) {
    const spot = at[strain.id]
    if (!spot) continue
    const pull = score ** 12
    x += spot[0] * pull
    y += spot[1] * pull
    total += pull
  }
  return total > 0 ? [x / total, y / total] : null
}
