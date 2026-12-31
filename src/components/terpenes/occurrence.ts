import { type Basis, measurement, terpeneStatus } from '@/lib/strainTerpenes'
import type { Strain } from '@/lib/types'

export interface MeasuredIn {
  strain: Strain
  /** Part of all terpenes the source reported, 0 to 1. */
  share: number
  value: number
  unit: string
  samples: number | null
  /** What the share is a share of. Only amounts in flower can be laid next to each other. */
  basis: Basis
  leads: boolean
}

export interface RankedIn {
  strain: Strain
  /** 1 is the most abundant. */
  place: number
  of: number
}

export interface Occurrence {
  measured: MeasuredIn[]
  ranked: RankedIn[]
  /** The source says "pinene" without naming the form. Only for alpha- and beta-pinene. */
  unnamed: RankedIn[]
  trace: Strain[]
  absent: Strain[]
}

const UNNAMED: Record<string, string> = { 'alpha-pinene': 'pinene', 'beta-pinene': 'pinene' }

const byName = (a: { strain: Strain }, b: { strain: Strain }) => a.strain.name.localeCompare(b.strain.name, 'en')

/**
 * Where a terpene shows up in the strain data. Amounts come from different labs and units, so measured strains
 * are ordered by share of their own total, and rankings without amounts stay in a list of their own.
 */
export function occurrence(terpeneId: string, strains: Strain[]): Occurrence {
  const ranking = (id: string | undefined): RankedIn[] =>
    strains
      .flatMap((strain): RankedIn[] => {
        const status = id ? terpeneStatus(strain, id) : null
        return status?.kind === 'ranked' ? [{ strain, place: status.place, of: strain.dominantTerpenes!.length }] : []
      })
      .sort((a, b) => a.place - b.place || byName(a, b))
  const withStatus = (kind: 'trace' | 'absent') => strains.filter((strain) => terpeneStatus(strain, terpeneId).kind === kind)

  return {
    measured: strains
      .flatMap((strain): MeasuredIn[] => {
        const data = measurement(strain)
        const reading = data?.readings.find((r) => r.id === terpeneId)
        if (!data || !reading) return []
        const { share, value } = reading
        return [{ strain, share, value, unit: data.unit, samples: data.n, basis: data.basis, leads: data.readings[0] === reading }]
      })
      .sort((a, b) => b.share - a.share || byName(a, b)),
    ranked: ranking(terpeneId),
    unnamed: ranking(UNNAMED[terpeneId]),
    trace: withStatus('trace'),
    absent: withStatus('absent'),
  }
}

/** Strains where it is the largest terpene, whether measured or ranked. */
export const leadsIn = ({ measured, ranked }: Occurrence): number =>
  measured.filter(({ leads }) => leads).length + ranked.filter(({ place }) => place === 1).length
