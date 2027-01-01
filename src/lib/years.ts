import { parseEra } from './eras'

export interface YearStep {
  /** Null for the strains whose sources give no date. They come last. */
  year: number | null
  ids: string[]
}

/** The earliest year the sources give. "1970s" counts as 1970, and "by 2016" as 2016, because nothing earlier is known. */
export const firstYear = (era: string | null): number | null => {
  const span = parseEra(era)
  return span?.from ?? span?.to ?? null
}

/** Strains in the order of their first year, one step per year. */
export function yearSteps(nodes: { id: string; era: string | null }[]): YearStep[] {
  const byYear = new Map<number | null, string[]>()
  for (const { id, era } of nodes) {
    const year = firstYear(era)
    byYear.set(year, [...(byYear.get(year) ?? []), id])
  }
  return [...byYear].map(([year, ids]) => ({ year, ids })).sort((a, b) => (a.year ?? Infinity) - (b.year ?? Infinity))
}

/** The eras as stretches of one time line, by the year in which each begins. */
export const STRETCHES: { name: string; from: number | null }[] = [
  { name: 'Landraces', from: -Infinity },
  { name: 'First breeders', from: 1950 },
  { name: 'Seed banks', from: 1984 },
  { name: 'Diesel years', from: 1990 },
  { name: 'Cookies era', from: 2007 },
  { name: 'Legal markets', from: 2012 },
  { name: 'No date', from: null },
]

/** The stretch a year belongs to. */
export const stretchOf = (year: number | null) =>
  year === null ? STRETCHES.length - 1 : STRETCHES.findLastIndex(({ from }) => from !== null && from <= year)

/**
 * Every stretch is equally wide on the time line, so that each has room for its name, and its steps share that room.
 * Returns where each step stands, from 0 to the number of stretches. The end of the line is the finished picture.
 */
export function timeLine(steps: YearStep[]): number[] {
  const members = STRETCHES.map((_, i) => steps.filter(({ year }) => stretchOf(year) === i))
  return steps.map((step) => {
    const i = stretchOf(step.year)
    return i + (members[i]!.indexOf(step) + 0.5) / members[i]!.length
  })
}

/** Groups of homes that lie close together, as lists of ids. A group of one is left out. */
export function crowds(homes: { id: string; x: number; y: number }[], near: number): string[][] {
  const open = new Set(homes)
  const groups: string[][] = []
  for (const start of homes) {
    if (!open.delete(start)) continue
    const group = [start]
    for (const one of group) for (const other of open) if (Math.hypot(one.x - other.x, one.y - other.y) <= near && open.delete(other)) group.push(other)
    if (group.length > 1) groups.push(group.map(({ id }) => id))
  }
  return groups
}
