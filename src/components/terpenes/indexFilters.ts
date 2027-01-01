import type { Subject } from '@/lib/paperFilters'
import { AROMA_FAMILIES, type AromaFamily } from './aromaFamilies'
import { type Finding, humanReach, type HumanReach } from './findings'

export type Evidence = 'all' | HumanReach

export interface IndexFilters {
  aroma: AromaFamily | ''
  evidence: Evidence
}

const EVIDENCE: HumanReach[] = ['alone', 'mixture', 'none']

export const NO_FILTERS: IndexFilters = { aroma: '', evidence: 'all' }

export function parseFilters(query: string): IndexFilters {
  const params = new URLSearchParams(query)
  // Older links say "people".
  const evidence = params.get('studied')?.replace('people', 'alone')
  return {
    aroma: AROMA_FAMILIES.find((family) => family === params.get('aroma')) ?? '',
    evidence: EVIDENCE.find((value) => value === evidence) ?? 'all',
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
  human: HumanReach
}

export const matches = (row: Filterable, { aroma, evidence }: IndexFilters): boolean =>
  (!aroma || row.families.includes(aroma)) && (evidence === 'all' || row.human === evidence)

const REACH: Record<Subject, string> = {
  people: 'Studied in people',
  animals: 'Tested in animals, not in people',
  cells: 'Tested in cells only',
  reviews: 'Covered by reviews only',
  chemistry: 'Measured in plants only',
}

/** How far research has come, in a few words. */
export function reach(findings: Finding[]): string {
  const human = humanReach(findings)
  if (human !== 'none') return human === 'alone' ? REACH.people : 'In people only as part of a mixture'
  const closest = (['animals', 'cells', 'reviews', 'chemistry'] as const).find((s) => findings.some((f) => f.subject === s))
  return closest ? REACH[closest] : 'No findings yet'
}
