import { searchStrains } from './search'
import { aromaOf, measurement, terpeneLabel, terpeneWeights } from './strainTerpenes'
import type { Strain, Terpene } from './types'

export type DataKind = 'measured' | 'ranking' | 'none'

export interface Segment {
  id: string
  name: string
  /** Share of the reported terpenes, 0 to 1. Null when the source gave only an order. */
  share: number | null
}

/** A strain reduced to what the list needs, so the browser does not download the research files. */
export interface StrainRow {
  id: string
  name: string
  aliases: string[]
  type: string | null
  kind: DataKind
  /** Highest first. */
  terpenes: Segment[]
  samples: number | null
  /** Aroma words of the first three terpenes. Words describe the terpenes, not the strain. */
  aromas: string[]
  /** Words growers, press or papers use for the strain itself. Empty when we have no source. */
  described: string[]
}

export const TOP = 3

export function toRow(strain: Strain, terpenes: Terpene[]): StrainRow {
  const measured = measurement(strain)
  const listed: { id: string; share: number | null }[] =
    measured?.readings ?? terpeneWeights(strain)?.weights.map(({ id }) => ({ id, share: null })) ?? []
  return {
    id: strain.id,
    name: strain.name,
    aliases: strain.aliases,
    type: strain.type,
    kind: measured ? 'measured' : listed.length > 0 ? 'ranking' : 'none',
    terpenes: listed.map(({ id, share }) => ({ id, share, name: terpeneLabel(terpenes, id) })),
    samples: measured?.n ?? null,
    aromas: [...new Set(listed.slice(0, TOP).flatMap(({ id }) => aromaOf(terpenes, id)))],
    described: strain.aromas ?? [],
  }
}

export const SORTS = ['name', 'lead', 'share', 'samples'] as const
export type Sort = (typeof SORTS)[number]

export interface StrainFilters {
  q: string
  /** Leading terpene. */
  lead: string
  /** Any terpene in the profile. "any-pinene" covers both forms and the unspecified one. */
  has: string
  /** A word for one of the main terpenes, or "described-" and a word used for the strain itself. */
  aroma: string
  kind: string
  type: string
  sort: Sort
}

export const NO_FILTERS: StrainFilters = { q: '', lead: '', has: '', aroma: '', kind: '', type: '', sort: 'name' }
const KEYS = Object.keys(NO_FILTERS) as (keyof StrainFilters)[]

export function parseFilters(params: { get(key: string): string | null }): StrainFilters {
  const filters = { ...NO_FILTERS }
  for (const key of KEYS) {
    const value = params.get(key)
    if (value === null) continue
    if (key === 'sort') filters.sort = SORTS.find((sort) => sort === value) ?? 'name'
    else filters[key] = value
  }
  return filters
}

/** Only what differs from the default, in a fixed order, so equal filters give equal links. */
export function filtersToQuery(filters: StrainFilters): string {
  const params = new URLSearchParams()
  for (const key of KEYS) {
    const value = key === 'q' ? filters.q.trim() : filters[key]
    if (value && value !== NO_FILTERS[key]) params.set(key, value)
  }
  return params.toString()
}

export const ANY_PINENE = 'any-pinene'
const PINENES = ['pinene', 'alpha-pinene', 'beta-pinene']

export const matchesTerpene = (id: string, wanted: string): boolean =>
  wanted === ANY_PINENE ? PINENES.includes(id) : id === wanted

/** Share of the wanted terpene; without one, share of the leading terpene. Null when unknown. */
export function shareOf(row: StrainRow, wanted: string): number | null {
  if (row.kind !== 'measured') return null
  if (!wanted) return row.terpenes[0]?.share ?? null
  return row.terpenes.filter(({ id }) => matchesTerpene(id, wanted)).reduce((sum, { share }) => sum + (share ?? 0), 0)
}

const DESCRIBED = 'described-'

const matchesAroma = (row: StrainRow, wanted: string): boolean =>
  wanted.startsWith(DESCRIBED) ? row.described.includes(wanted.slice(DESCRIBED.length)) : row.aromas.includes(wanted)

const byName = (a: StrainRow, b: StrainRow) => a.name.localeCompare(b.name, 'en')

export function filterRows(rows: StrainRow[], filters: StrainFilters): StrainRow[] {
  const { q, lead, has, aroma, kind, type, sort } = filters
  const found = searchStrains(rows, q).filter(
    (row) =>
      (!lead || row.terpenes[0]?.id === lead) &&
      (!has || row.terpenes.some(({ id }) => matchesTerpene(id, has))) &&
      (!aroma || matchesAroma(row, aroma)) &&
      (!kind || row.kind === kind) &&
      (!type || (row.type ?? 'none') === type),
  )
  // A search by name keeps its own order: names that start with the query first.
  if (sort === 'name') return q.trim() ? found : [...found].sort(byName)

  const leads = leadCounts(rows).map(({ id }) => id)
  const place = (row: StrainRow) => {
    const index = row.terpenes.findIndex(({ id }) => (has ? matchesTerpene(id, has) : true))
    return index < 0 ? Infinity : index
  }
  const leadIndex = (row: StrainRow) => (row.terpenes[0] ? leads.indexOf(row.terpenes[0].id) : leads.length)
  const compare: Record<Exclude<Sort, 'name'>, (a: StrainRow, b: StrainRow) => number> = {
    lead: (a, b) => leadIndex(a) - leadIndex(b),
    // Measured strains by share; rankings have no share, so they follow, ordered by place.
    share: (a, b) => {
      const [x, y] = [shareOf(a, has), shareOf(b, has)]
      if (x !== null && y !== null) return y - x
      if (x !== null || y !== null) return x === null ? 1 : -1
      return place(a) === place(b) ? 0 : place(a) - place(b)
    },
    samples: (a, b) => (b.samples ?? -1) - (a.samples ?? -1),
  }
  return [...found].sort((a, b) => compare[sort](a, b) || byName(a, b))
}

/** Leading terpenes with the number of strains each leads, most common first. */
export function leadCounts(rows: StrainRow[]): { id: string; name: string; count: number }[] {
  const counts = new Map<string, { id: string; name: string; count: number }>()
  for (const { terpenes } of rows) {
    const lead = terpenes[0]
    if (!lead) continue
    const entry = counts.get(lead.id) ?? { id: lead.id, name: lead.name, count: 0 }
    counts.set(lead.id, { ...entry, count: entry.count + 1 })
  }
  return [...counts.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

export interface Option {
  value: string
  label: string
  /** Heading in the menu. */
  group?: string
}

/** Choices that exist in the data, so no filter can offer something that never matches. */
export function filterOptions(rows: StrainRow[]): { has: Option[]; aroma: Option[]; type: Option[] } {
  const names = new Map(rows.flatMap((row) => row.terpenes.map(({ id, name }) => [id, name] as const)))
  const has = [...names]
    .map(([value, name]) => ({ value, label: value === 'pinene' ? 'Pinene, form not stated' : name }))
    .sort((a, b) => a.label.localeCompare(b.label))
  if (PINENES.filter((id) => names.has(id)).length > 1) has.push({ value: ANY_PINENE, label: 'Pinene, any form' })
  const words = (list: string[]) =>
    [...new Set(list)].sort().map((value) => ({ value, label: value.charAt(0).toUpperCase() + value.slice(1) }))
  const type = words(rows.flatMap((row) => row.type ?? []))
  if (rows.some((row) => !row.type)) type.push({ value: 'none', label: 'Unlabelled' })
  const aroma: Option[] = [
    ...words(rows.flatMap((row) => row.described)).map(({ value, label }) => ({
      value: DESCRIBED + value,
      label,
      group: 'Strain described as',
    })),
    ...words(rows.flatMap((row) => row.aromas)).map((option) => ({ ...option, group: 'A main terpene smells' })),
  ]
  return { has, aroma, type }
}
