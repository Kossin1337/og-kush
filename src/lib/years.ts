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
    // "Legal until 1987" tells when something ended. Nobody began in that year.
    const year = /\buntil\b/i.test(era ?? '') ? null : firstYear(era)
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

/**
 * For a window that shows only a part of the world: strains of one year that lie too far apart for one picture come one
 * group after the other, each step with the same year. `fits` says whether homes fit in the picture together.
 */
export function splitSteps<Home extends { id: string; x: number; y: number }>(steps: YearStep[], homes: Map<string, Home>, fits: (homes: Home[]) => boolean): YearStep[] {
  return steps.flatMap(({ year, ids }) => {
    const open = new Set(ids.flatMap((id) => homes.get(id) ?? []))
    const groups: YearStep[] = []
    const away = (a: Home, b: Home) => Math.hypot(a.x - b.x, a.y - b.y)
    let seed = [...open][0]
    while (seed) {
      const from: Home = seed
      const group: Home[] = []
      for (const home of [...open].sort((a, b) => away(a, from) - away(b, from)))
        if (group.length === 0 || fits([...group, home])) {
          group.push(home)
          open.delete(home)
        }
      // In the order of the data, as before.
      groups.push({ year, ids: ids.filter((id) => group.some((home) => home.id === id)) })
      // On to the nearest of the others, so that the picture travels as little as it can.
      seed = [...open].sort((a, b) => away(a, from) - away(b, from))[0]
    }
    return groups
  })
}
