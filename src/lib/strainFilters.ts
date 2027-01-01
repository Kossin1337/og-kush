import { leadsInCbd, type Potency, potencyOf, testedText } from './potency'
import { normalise, searchStrains, soundsLike } from './search'
import type { StrainCardData } from './strainCards'
import { aromaOf, measurement, terpeneLabel, terpeneWeights } from './strainTerpenes'
import { type Evidence, evidenceOf, UNCHECKED } from './strainEvidence'
import type { Strain, Terpene } from './types'
import { smellGroups } from './smells'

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
  /** THC and CBD. Empty when we have no sourced figure. */
  potency: Potency[]
  /** A source gives it more CBD than THC. */
  cbd?: true
  /** "4 samples tested". Empty without a figure. */
  tested: string
  /** What stands behind the terpene numbers. */
  evidence: Evidence[]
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
    potency: potencyOf(strain),
    ...(leadsInCbd(strain) ? { cbd: true as const } : {}),
    tested: strain.cannabinoids ? testedText(strain) : '',
    evidence: evidenceOf(strain),
  }
}

/** The first one is the default: the best measured strains open the page. */
export const SORTS = ['samples', 'name', 'lead', 'share', 'thc', 'cbd'] as const
export type Sort = (typeof SORTS)[number]
export const VIEWS = ['grid', 'list'] as const
export type View = (typeof VIEWS)[number]

export interface StrainFilters {
  q: string
  /** Leading terpene. */
  lead: string
  /** Any terpene in the profile. "any-pinene" covers both forms and the unspecified one. */
  has: string
  /** A word used for the strain itself, or "terpene-" and a word for one of its main terpenes. */
  aroma: string
  kind: string
  type: string
  /** "thc" for strains with a THC figure, "cbd" for those with more than a trace of CBD. */
  potency: string
  /** "checked" leaves out strains whose source we have not opened yet. */
  source: string
  sort: Sort
  view: View
}

export const NO_FILTERS: StrainFilters = {
  q: '',
  lead: '',
  has: '',
  aroma: '',
  kind: '',
  type: '',
  potency: '',
  source: '',
  sort: SORTS[0],
  view: VIEWS[0],
}
const KEYS = Object.keys(NO_FILTERS) as (keyof StrainFilters)[]

export function parseFilters(params: { get(key: string): string | null }): StrainFilters {
  const filters = { ...NO_FILTERS }
  for (const key of KEYS) {
    const value = params.get(key)
    if (value === null) continue
    if (key === 'sort') filters.sort = SORTS.find((sort) => sort === value) ?? NO_FILTERS.sort
    else if (key === 'view') filters.view = VIEWS.find((view) => view === value) ?? NO_FILTERS.view
    else if (key === 'source') filters.source = value === 'checked' ? value : ''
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

const OF_TERPENE = 'terpene-'

const matchesAroma = (row: StrainRow, wanted: string): boolean =>
  wanted.startsWith(OF_TERPENE) ? row.aromas.includes(wanted.slice(OF_TERPENE.length)) : row.described.includes(wanted)

const amountOf = (row: StrainRow, key: Potency['key']) => row.potency.find((entry) => entry.key === key)?.max ?? null

/** CBD at or below this is a trace, which nearly every strain has. */
const REAL_CBD = 1

const matchesPotency = (row: StrainRow, wanted: string): boolean => {
  const [thc, cbd] = [amountOf(row, 'thc'), amountOf(row, 'cbd')]
  if (wanted === 'cbd') return cbd !== null && cbd > REAL_CBD
  return wanted === 'thc' && thc !== null
}

/** Somebody of us opened the source of its terpenes. */
export const isChecked = (row: StrainRow): boolean => row.evidence.every(({ text }) => text !== UNCHECKED)

const byName = (a: StrainRow, b: StrainRow) => a.name.localeCompare(b.name, 'en')

/** What a query asks for when it is about a smell. */
export interface AskedSmell {
  /** Words our sources use for it. */
  words: string[]
  /** "sweet and earthy", ready for "described as …". */
  text: string
  /** Strains with such a smell, before any other filter. */
  ids: Set<string>
}

const oneOf = new Intl.ListFormat('en-GB', { type: 'disjunction' })
const allOf = new Intl.ListFormat('en-GB')

/** Reads smells in "weed that smells like oranges" or just "petrol". Null without one, or when the question says "not". */
export function askedSmell(rows: StrainRow[], query: string): AskedSmell | null {
  const known = new Set(rows.flatMap(({ described }) => described))
  const asked = smellGroups(query)
    .map((words) => words.filter((word) => known.has(word)))
    .filter((words) => words.length > 0)
  if (asked.length === 0) return null
  const has = (row: StrainRow) => (words: string[]) => words.some((word) => row.described.includes(word))
  const every = rows.filter((row) => asked.every(has(row)))
  const found = every.length > 0 ? every : rows.filter((row) => asked.some(has(row)))
  const words = [...new Set(asked.flat())]
  return {
    words,
    text: every.length > 0 ? allOf.format(asked.map((group) => oneOf.format(group))) : oneOf.format(words),
    ids: new Set(found.map(({ id }) => id)),
  }
}

const separate = (text: string) => ` ${text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).join(' ')} `

/** Whether a name is part of the query or the query part of a name, letter by letter. */
const isNamed = ({ name, aliases }: StrainRow, query: string): boolean =>
  [name, ...aliases].some(
    (label) =>
      normalise(label).includes(normalise(query)) || (normalise(label).length > 2 && separate(query).includes(separate(label))),
  )

/** Names first. A smell counts when no name fits as typed, and a slip of the pen only when it is no smell either. */
function answer(rows: StrainRow[], query: string): { rows: StrainRow[]; smell: AskedSmell | null } {
  const named = searchStrains(rows, query)
  if (!query.trim() || named.some((row) => isNamed(row, query))) return { rows: named, smell: null }
  const smell = askedSmell(rows, query)
  return smell ? { rows: rows.filter(({ id }) => smell.ids.has(id)), smell } : { rows: named, smell: null }
}

/** The smell a query was read as, when it was not a name. */
export const smellInsteadOfName = (rows: StrainRow[], query: string) => answer(rows, query).smell

export function filterRows(rows: StrainRow[], filters: StrainFilters): StrainRow[] {
  const { q, lead, has, aroma, kind, type, potency, source, sort } = filters
  const { rows: answers, smell } = answer(rows, q)
  const found = answers.filter(
    (row) =>
      (!lead || row.terpenes[0]?.id === lead) &&
      (!has || row.terpenes.some(({ id }) => matchesTerpene(id, has))) &&
      (!aroma || matchesAroma(row, aroma)) &&
      (!kind || row.kind === kind) &&
      (!type || (row.type ?? 'none') === type) &&
      (!potency || matchesPotency(row, potency)) &&
      (source !== 'checked' || isChecked(row)),
  )
  // A search by name keeps its own order: names that start with the query first.
  if (sort === NO_FILTERS.sort && q.trim() && !smell) return found

  const leads = leadCounts(rows).map(({ id }) => id)
  const place = (row: StrainRow) => {
    const index = row.terpenes.findIndex(({ id }) => (has ? matchesTerpene(id, has) : true))
    return index < 0 ? Infinity : index
  }
  const leadIndex = (row: StrainRow) => (row.terpenes[0] ? leads.indexOf(row.terpenes[0].id) : leads.length)
  // Some papers do not state how many samples they tested. Those still come before an order without amounts.
  const results = (row: StrainRow) => row.samples ?? (row.kind === 'measured' ? 0 : -1)
  const compare: Record<Sort, (a: StrainRow, b: StrainRow) => number> = {
    name: byName,
    lead: (a, b) => leadIndex(a) - leadIndex(b),
    // Measured strains by share; rankings have no share, so they follow, ordered by place.
    share: (a, b) => {
      const [x, y] = [shareOf(a, has), shareOf(b, has)]
      if (x !== null && y !== null) return y - x
      if (x !== null || y !== null) return x === null ? 1 : -1
      return place(a) === place(b) ? 0 : place(a) - place(b)
    },
    samples: (a, b) => results(b) - results(a),
    // Strains without a figure follow.
    thc: (a, b) => (amountOf(b, 'thc') ?? -1) - (amountOf(a, 'thc') ?? -1),
    cbd: (a, b) => (amountOf(b, 'cbd') ?? -1) - (amountOf(a, 'cbd') ?? -1),
  }
  return [...found].sort((a, b) => compare[sort](a, b) || byName(a, b))
}

export interface Shelf {
  kind: 'measured' | 'order'
  rows: StrainRow[]
}

/** Measured strains first, the ones with an order only on a shelf of their own. A search puts its best match on top. */
export function shelvesOf(rows: StrainRow[], searching = false): Shelf[] {
  const shelves: Shelf[] = [
    { kind: 'measured', rows: rows.filter(({ kind }) => kind === 'measured') },
    { kind: 'order', rows: rows.filter(({ kind }) => kind !== 'measured') },
  ]
  if (searching && rows[0] && rows[0].kind !== 'measured') shelves.reverse()
  return shelves.filter((shelf) => shelf.rows.length > 0)
}

/** Strains whose sources name the same terpenes in the same order. They get the same bloom, so they stand together. */
export interface OrderGroup {
  key: string
  rows: StrainRow[]
  /** How many strains have this order, also those a filter hides. */
  total: number
}

const orderOf = (row: StrainRow) => row.terpenes.map(({ id }) => id).join()

/** Groups of at least two, and the rows whose order nobody shares. Keeps the order of `shown`, or the largest first. */
export function groupOrders(shown: StrainRow[], all: StrainRow[], largestFirst = false): { groups: OrderGroup[]; alone: StrainRow[] } {
  const totals = new Map<string, number>()
  for (const row of all) if (row.kind === 'ranking') totals.set(orderOf(row), (totals.get(orderOf(row)) ?? 0) + 1)
  const found = new Map<string, StrainRow[]>()
  for (const row of shown) found.set(orderOf(row), [...(found.get(orderOf(row)) ?? []), row])
  const groups = [...found]
    .filter(([, rows]) => rows.length > 1)
    .map(([key, rows]) => ({ key, rows, total: totals.get(key) ?? rows.length }))
  if (largestFirst) groups.sort((a, b) => b.rows.length - a.rows.length)
  return { groups, alone: [...found.values()].filter((rows) => rows.length === 1).flat() }
}

const CARD_TERPENES = 3
const CARD_SMELLS = 3

/** The row as a card. A terpene or smell the list is filtered by is always on it, in place of the third one if need be. */
export function rowToCard(row: StrainRow, wanted = '', smell = ''): StrainCardData {
  const listed = row.terpenes.slice(0, CARD_TERPENES)
  const found = wanted ? row.terpenes.find(({ id }) => matchesTerpene(id, wanted)) : undefined
  if (found && !listed.includes(found)) listed.splice(-1, 1, found)
  const aromas = row.described.slice(0, CARD_SMELLS)
  if (row.described.includes(smell) && !aromas.includes(smell)) aromas.splice(-1, 1, smell)
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    aromas,
    ...(row.cbd ? { cbd: true as const } : {}),
    top: listed.map(({ id, name, share }) => ({ id, name, share: share === null ? null : Math.round(share * 100) })),
  }
}

/** The nickname a search found, when the name itself does not contain what was typed. */
export function matchedNickname({ name, aliases }: Pick<StrainRow, 'name' | 'aliases'>, query: string): string | null {
  const needle = normalise(query)
  if (!needle || normalise(name).includes(needle)) return null
  return (
    aliases.find((alias) => normalise(alias).includes(needle)) ??
    (soundsLike(query, name) ? null : (aliases.find((alias) => soundsLike(query, alias)) ?? null))
  )
}

/** Words used for the strains themselves, most used first. */
export function smellCounts(rows: StrainRow[]): { word: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const word of rows.flatMap(({ described }) => described)) counts.set(word, (counts.get(word) ?? 0) + 1)
  return [...counts]
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count || (a.word < b.word ? -1 : 1))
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
export function filterOptions(rows: StrainRow[]): { has: Option[]; aroma: Option[]; type: Option[]; potency: Option[] } {
  const names = new Map(rows.flatMap((row) => row.terpenes.map(({ id, name }) => [id, name] as const)))
  const has = [...names]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label))
  if (PINENES.filter((id) => names.has(id)).length > 1) has.push({ value: ANY_PINENE, label: 'Pinene, any type' })
  const words = (list: string[]) =>
    [...new Set(list)].sort().map((value) => ({ value, label: value.charAt(0).toUpperCase() + value.slice(1) }))
  const type = words(rows.flatMap((row) => row.type ?? []))
  if (rows.some((row) => !row.type)) type.push({ value: 'none', label: 'Unlabelled' })
  const aroma: Option[] = [
    ...words(rows.flatMap((row) => row.described)).map((option) => ({
      ...option,
      group: 'The strain is described as',
    })),
    ...words(rows.flatMap((row) => row.aromas)).map(({ value, label }) => ({
      value: OF_TERPENE + value,
      label,
      group: 'A main terpene smells',
    })),
  ]
  const potency = [
    { value: 'thc', label: 'THC figure known' },
    { value: 'cbd', label: `CBD above ${REAL_CBD}%` },
  ].filter(({ value }) => rows.some((row) => matchesPotency(row, value)))
  return { has, aroma, type, potency }
}
