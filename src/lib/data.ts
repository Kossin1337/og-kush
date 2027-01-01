import lineageJson from '@data/lineage.json'
import papersJson from '@data/papers.json'
import strainsJson from '@data/strains.json'
import terpenesJson from '@data/terpenes.json'
import type { EvidenceLevel, Lineage, Paper, Strain, Terpene } from './types'

export const papers = papersJson as unknown as Paper[]
export const terpenes = terpenesJson as unknown as Terpene[]
export const strains = strainsJson as unknown as Strain[]
export const lineage = lineageJson as unknown as Lineage

export const EVIDENCE_LABEL: Record<EvidenceLevel, string> = {
  'systematic-review': 'Systematic review',
  rct: 'Human trial',
  observational: 'Observational study',
  uncontrolled: 'Trial without a control group',
  'reaction-test': 'Smell or skin test in people',
  'case-report': 'Case report',
  animal: 'Animal study',
  'in-vitro': 'Lab study in cells',
  review: 'Narrative review',
  chemistry: 'Chemical analysis',
}

/** Strongest evidence about effects in people first. */
export const EVIDENCE_ORDER: EvidenceLevel[] = [
  'systematic-review',
  'rct',
  'observational',
  'uncontrolled',
  'reaction-test',
  'case-report',
  'review',
  'animal',
  'in-vitro',
  'chemistry',
]

export const terpeneName = (id: string): string =>
  terpenes.find((t) => t.id === id)?.name ?? id.replace(/-/g, ' ')
