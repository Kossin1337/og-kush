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
