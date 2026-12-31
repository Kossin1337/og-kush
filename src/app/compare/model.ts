import { VERIFICATION_LABEL } from '@/components/SourceList'
import { lineage, strains, terpenes } from '@/lib/data'
import { parentsOf } from '@/lib/lineage'
import { overlap, type Similarity } from '@/lib/similarity'
import {
  BASIS_LABEL,
  measurement,
  terpeneLabel,
  terpeneStatus,
  terpeneWeights,
  type Basis,
  type Measurement,
  type TerpeneStatus,
  type TerpeneWeights,
} from '@/lib/strainTerpenes'
import type { Strain } from '@/lib/types'

export type CompareStatus = TerpeneStatus | { kind: 'see-forms' } | { kind: 'form-unknown' }

export interface CompareColumn {
  id: string
  name: string
  kind: 'measured' | 'ranking' | 'none'
  unit: string | null
  basis: Basis | null
  weights: TerpeneWeights | null
  facts: Record<string, string>
}

export interface CompareRow {
  id: string
  name: string
  hasPage: boolean
  /** One entry per column. */
  cells: CompareStatus[]
}

export interface ComparePair {
  names: [string, string]
  result: Similarity
  /** Terpene whose share differs most, among those both labs tested for. */
  widest: { name: string; shares: [number, number] } | null
}

export interface CompareModel {
  columns: CompareColumn[]
  rows: CompareRow[]
  pairs: ComparePair[]
}

export const FACT_ROWS = [
  'Data',
  'Lab results',
  'Method',
  'Source status',
  'Shop label',
  'Era',
  'Place',
  'Parents',
] as const

const PINENE_FORMS = ['alpha-pinene', 'beta-pinene']

function facts(strain: Strain, measured: Measurement | null): Record<(typeof FACT_ROWS)[number], string> {
  const node = lineage.nodes.find(({ id }) => id === strain.id)
  const ranked = !measured && Boolean(strain.dominantTerpenes?.length)
  const checked = measured ? strain.terpeneProfile?.verification : strain.dominantSources?.[0]?.verification
  const parents = parentsOf(lineage, strain.id).map(({ node: parent, edge }) =>
    edge.confidence === 'documented' ? parent.name : `${parent.name} (${edge.confidence.replace('-', ' ')})`,
  )
  return {
    Data: measured ? `${BASIS_LABEL[measured.basis]}, ${measured.unit}` : ranked ? 'Order only' : 'None yet',
    'Lab results': measured?.n?.toString() ?? (measured || ranked ? 'Not stated' : ''),
    Method: measured?.method ?? (measured || ranked ? 'Not stated' : ''),
    'Source status': checked ? VERIFICATION_LABEL[checked] : '',
    'Shop label': strain.type ?? 'None',
    Era: node?.era ?? 'Unknown',
    Place: node?.origin ? [node.origin.place, node.origin.country].filter(Boolean).join(', ') : 'Unknown',
    Parents: parents.length > 0 ? parents.join(', ') : 'No sourced parents',
  }
}

/** Unspecified pinene and its two forms overlap, so neither side may read as "missing". */
function status(strain: Strain, measured: Measurement | null, id: string): CompareStatus {
  const found = terpeneStatus(strain, id)
  if (found.kind !== 'unknown') return found
  if (id === 'pinene' && measured?.readings.some((r) => PINENE_FORMS.includes(r.id))) return { kind: 'see-forms' }
  if (PINENE_FORMS.includes(id) && terpeneStatus(strain, 'pinene').kind !== 'unknown') return { kind: 'form-unknown' }
  return found
}

export function buildComparison(ids: string[]): CompareModel {
  const chosen = [...new Set(ids)].flatMap((id) => strains.find((strain) => strain.id === id) ?? []).slice(0, 3)
  const profiles = chosen.map(measurement)

  const listed = new Set(chosen.flatMap((strain) => terpeneWeights(strain)?.weights.map(({ id }) => id) ?? []))
  const rows = [...listed].map((id) => ({
    id,
    name: id === 'pinene' ? 'Pinene, form not stated' : terpeneLabel(terpenes, id),
    hasPage: terpenes.some((terpene) => terpene.id === id),
    cells: chosen.map((strain, index) => status(strain, profiles[index] ?? null, id)),
  }))
  // Largest measured share first. Terpenes known only from a ranking follow in that order.
  const share = (row: CompareRow) => Math.max(0, ...row.cells.map((c) => (c.kind === 'amount' ? c.reading.share : 0)))
  const place = (row: CompareRow) => Math.min(...row.cells.map((c) => (c.kind === 'ranked' ? c.place : Infinity)))
  rows.sort((a, b) => share(b) - share(a) || place(a) - place(b))

  const pairs = chosen.flatMap((a, i) =>
    chosen.slice(i + 1).map((b, offset): ComparePair => {
      const [left, right] = [profiles[i] ?? null, profiles[i + 1 + offset] ?? null]
      const result = overlap(left, right)
      const shareIn = (profile: Measurement | null, id: string) =>
        profile?.readings.find((r) => r.id === id)?.share ?? 0
      const [widest] =
        result.score === null
          ? []
          : result.shared
              .map((id) => ({
                name: terpeneLabel(terpenes, id),
                shares: [shareIn(left, id), shareIn(right, id)] as [number, number],
              }))
              .sort((x, y) => Math.abs(y.shares[0] - y.shares[1]) - Math.abs(x.shares[0] - x.shares[1]))
      return { names: [a.name, b.name], result, widest: widest ?? null }
    }),
  )

  const columns = chosen.map((strain, index): CompareColumn => {
    const measured = profiles[index] ?? null
    const weights = terpeneWeights(strain)
    return {
      id: strain.id,
      name: strain.name,
      kind: measured ? 'measured' : weights ? 'ranking' : 'none',
      unit: measured?.unit ?? null,
      basis: measured?.basis ?? null,
      weights,
      facts: facts(strain, measured),
    }
  })
  return { columns, rows, pairs }
}
