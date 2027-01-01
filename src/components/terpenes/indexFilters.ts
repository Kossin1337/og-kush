import { AROMA_FAMILIES, type AromaFamily } from './aromaFamilies'
import type { HumanReach } from './findings'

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
