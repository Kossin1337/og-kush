import type { Subject } from '@/lib/paperFilters'
import { AROMA_FAMILIES, type AromaFamily } from './aromaFamilies'
import { type Finding, studiedInPeople } from './findings'

export type Evidence = 'all' | 'people' | 'none'

export interface IndexFilters {
  aroma: AromaFamily | ''
  evidence: Evidence
}

export const NO_FILTERS: IndexFilters = { aroma: '', evidence: 'all' }

export function parseFilters(query: string): IndexFilters {
  const params = new URLSearchParams(query)
  const evidence = params.get('studied')
  return {
    aroma: AROMA_FAMILIES.find((family) => family === params.get('aroma')) ?? '',
    evidence: evidence === 'people' || evidence === 'none' ? evidence : 'all',
  }
}

export function filtersToQuery({ aroma, evidence }: IndexFilters): string {
  const params = new URLSearchParams()
  if (aroma) params.set('aroma', aroma)
  if (evidence !== 'all') params.set('studied', evidence)
  return params.toString()
}

export interface Filterable {
  families: AromaFamily[]
  people: boolean
}

export const matches = (row: Filterable, { aroma, evidence }: IndexFilters): boolean =>
  (!aroma || row.families.includes(aroma)) && (evidence === 'all' || row.people === (evidence === 'people'))

const REACH: Record<Subject, string> = {
  people: 'Studied in people',
  animals: 'Tested in animals, not in people',
  cells: 'Tested in cells only',
  reviews: 'Covered by reviews only',
  chemistry: 'Measured in plants only',
}

/** How far research has come, in a few words. */
export function reach(findings: Finding[]): string {
  if (studiedInPeople(findings)) return REACH.people
  const closest = (['animals', 'cells', 'reviews', 'chemistry'] as const).find((s) => findings.some((f) => f.subject === s))
  return closest ? REACH[closest] : 'No findings yet'
}
