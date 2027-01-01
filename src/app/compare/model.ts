import { VERIFICATION_LABEL } from '@/components/SourceList'
import { shortName } from '@/components/strains/facts'
import { type Finding, findingOf, type Lead, leadOf } from '@/components/strains/finding'
import { lineage, strains, terpenes } from '@/lib/data'
import { parentsOf } from '@/lib/lineage'
import { acidOnly, potencyOf, ratioOf, testedText } from '@/lib/potency'
import { overlap, type Similarity } from '@/lib/similarity'
import { type Evidence, evidenceOf } from '@/lib/strainEvidence'
import {
  BASIS_LABEL,
  measurement,
  percentText,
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
  evidence: Evidence[]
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
  /** What the two have in common and where they differ. */
  finding: Finding | null
  result: Similarity
  /** Terpene whose share differs most, among those both labs tested for. */
  widest: { name: string; shares: [number, number] } | null
  /** Shares of the terpenes both labs tested for, each profile adding up to 1. What the score is made of. */
  parts: ComparePart[]
}

export interface ComparePart {
  id: string
  name: string
  shares: [number, number]
  /** The same two shares as part of everything each lab reported, as in the table. */
  reported: [number, number]
}

export interface CompareModel {
  columns: CompareColumn[]
  rows: CompareRow[]
  pairs: ComparePair[]
  /** The same over everything on the page. */
  finding: Finding | null
  lead: Lead | null
}

const ledBy = (chosen: Strain[]) =>
  chosen.map((strain) => ({
    name: shortName(strain.name),
    terpenes: terpeneWeights(strain)?.weights.map(({ id }) => ({ id, name: terpeneLabel(terpenes, id) })) ?? [],
  }))

/** What stands out between these strains, in words. */
export const findingFor = (chosen: Strain[]): Finding | null => findingOf(ledBy(chosen))

const NO_PERCENTAGE = {
  'not-measured': 'There is no percentage, because we do not have amounts for both.',
  'different-basis': 'There is no percentage, because the labs measured in different ways.',
  'too-little-in-common': 'There is no percentage, because the two labs tested for different terpenes.',
}

/** What the page says first and largest. */
function leadFor(chosen: Strain[], pairs: ComparePair[]): Lead | null {
  const [only] = pairs.length === 1 ? pairs : []
  // A share of two profiles that match says nothing about three, so the page gives it for each two further down.
  if (!only) {
    const scored = pairs.filter(({ result }) => result.score !== null).length
    const why =
      scored === 0
        ? 'There is no percentage, because no two of them have amounts we can compare.'
        : `A percentage only compares two strains. ${scored === pairs.length ? 'You find it for each two' : scored === 1 ? 'You find it for the one pair with comparable amounts' : `You find it for the ${scored} pairs with comparable amounts`} further down.`
    return leadOf(ledBy(chosen), null, why)
  }
  const { result } = only
  return result.score === null ? leadOf(ledBy(chosen), null, NO_PERCENTAGE[result.reason]) : leadOf(ledBy(chosen), percentText(result.score))
}

export const FACT_ROWS = [
  'THC',
  'CBD',
  'Data',
  'Samples',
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
  const figure = (wanted: 'thc' | 'cbd') => {
    const found = potencyOf(strain).find(({ key }) => key === wanted)
    if (found) return `${found.amount} ${found.unit}, ${testedText(strain)}`
    const ratio = ratioOf(strain.id)
    if (wanted === 'cbd' && ratio) return `CBD to THC ${ratio.text}, as reported`
    const acid = acidOnly(strain).find(({ name }) => name === `${wanted.toUpperCase()}A`)
    return acid ? `${acid.amount} ${acid.name}, the acid form` : ''
  }
  return {
    THC: figure('thc'),
    CBD: figure('cbd'),
    Data: measured ? `${BASIS_LABEL[measured.basis]}, ${measured.unit}` : ranked ? 'Order only' : 'None yet',
    Samples: measured?.n?.toString() ?? '',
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

/** What the page opens with: two strains with many samples that are alike for about half. */
export const EXAMPLE = ['blue-dream', 'bubba-kush']

export function buildComparison(ids: string[]): CompareModel {
  const chosen = [...new Set(ids)].flatMap((id) => strains.find((strain) => strain.id === id) ?? []).slice(0, 3)
  const profiles = chosen.map(measurement)

  const listed = new Set(chosen.flatMap((strain) => terpeneWeights(strain)?.weights.map(({ id }) => id) ?? []))
  const rows = [...listed].map((id) => ({
    id,
    name: terpeneLabel(terpenes, id),
    hasPage: terpenes.some((terpene) => terpene.id === id),
    cells: chosen.map((strain, index) => status(strain, profiles[index] ?? null, id)),
  }))
  // The first measured column runs from its largest share down. What it does not have follows, by the next column.
  const share = (row: CompareRow, column: number) => {
    const cell = row.cells[column]
    return cell?.kind === 'amount' ? cell.reading.share : 0
  }
  const place = (row: CompareRow) => Math.min(...row.cells.map((c) => (c.kind === 'ranked' ? c.place : Infinity)))
  rows.sort(
    (a, b) =>
      chosen.map((_, column) => share(b, column) - share(a, column)).find((difference) => difference !== 0) ??
      place(a) - place(b),
  )

  const pairs = chosen.flatMap((a, i) =>
    chosen.slice(i + 1).map((b, offset): ComparePair => {
      const [left, right] = [profiles[i] ?? null, profiles[i + 1 + offset] ?? null]
      const result = overlap(left, right)
      const shareIn = (profile: Measurement | null, id: string) =>
        profile?.readings.find((r) => r.id === id)?.share ?? 0
      const names: [string, string] = [shortName(a.name), shortName(b.name)]
      const finding = findingFor([a, b])
      if (result.score === null) return { names, finding, result, widest: null, parts: [] }
      const common = result.shared.map((id): ComparePart => {
        const reported: [number, number] = [shareIn(left, id), shareIn(right, id)]
        return { id, name: terpeneLabel(terpenes, id), shares: reported, reported }
      })
      const gap = ({ shares: [x, y] }: ComparePart) => Math.abs(x - y)
      const [widest] = [...common].sort((x, y) => gap(y) - gap(x))
      const total = (side: 0 | 1) => common.reduce((sum, { shares }) => sum + shares[side], 0)
      const [inLeft, inRight] = [total(0), total(1)]
      const parts = common
        .map((part): ComparePart => ({ ...part, shares: [part.shares[0] / inLeft, part.shares[1] / inRight] }))
        .filter(({ shares }) => Math.max(...shares) > 0)
        .sort((x, y) => Math.min(...y.shares) - Math.min(...x.shares) || Math.max(...y.shares) - Math.max(...x.shares))
      return { names, finding, result, widest: widest ?? null, parts }
    }),
  )

  const columns = chosen.map((strain, index): CompareColumn => {
    const measured = profiles[index] ?? null
    const weights = terpeneWeights(strain)
    return {
      id: strain.id,
      name: shortName(strain.name),
      kind: measured ? 'measured' : weights ? 'ranking' : 'none',
      unit: measured?.unit ?? null,
      basis: measured?.basis ?? null,
      weights,
      evidence: evidenceOf(strain),
      facts: facts(strain, measured),
    }
  })
  return { columns, rows, pairs, finding: findingFor(chosen), lead: leadFor(chosen, pairs) }
}
