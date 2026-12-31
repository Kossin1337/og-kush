import type { Strain } from '@/lib/types'

export interface SpreadRow {
  id: string
  mean: number
  sd: number
}

/** Averages with their standard deviations, highest first. Null unless the source gave a spread for every value. */
export function profileSpread({ terpeneProfile }: Strain): SpreadRow[] | null {
  if (!terpeneProfile) return null
  const rows = Object.entries(terpeneProfile.values).map(([id, mean]) => ({
    id,
    mean,
    sd: terpeneProfile.spread?.[id] ?? NaN,
  }))
  if (rows.length === 0 || rows.some(({ sd }) => Number.isNaN(sd))) return null
  return rows.sort((a, b) => b.mean - a.mean)
}

/** Share of the total that two profiles do not have in common: 0 = same proportions, 1 = nothing shared. */
export function profileDistance(a: Record<string, number>, b: Record<string, number>): number {
  const total = (values: Record<string, number>) => Object.values(values).reduce((sum, value) => sum + value, 0)
  const ids = new Set([...Object.keys(a), ...Object.keys(b)])
  const [totalA, totalB] = [total(a), total(b)]
  return [...ids].reduce((sum, id) => sum + Math.abs((a[id] ?? 0) / totalA - (b[id] ?? 0) / totalB), 0) / 2
}

/** Terpenes a strain note lists as too low to measure, and as not detected. */
export function profileBlanks({ notes }: Strain): { tooLow: string[]; notDetected: string[] } {
  const ids = (pattern: RegExp) =>
    notes
      ?.match(pattern)?.[1]
      ?.split(',')
      .map((id) => id.trim())
      .filter((id) => /^[a-z-]+$/.test(id)) ?? []
  return {
    tooLow: ids(/Below limit of quantification \([^)]*\): ([a-z, -]+)\./),
    notDetected: ids(/Not detected: ([a-z, -]+)\./),
  }
}
