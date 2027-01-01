/** How much stands behind a strain's terpene numbers, in a few words that go right next to them. */
import { basisOf, measurement } from './strainTerpenes'
import type { Strain } from './types'

export interface Evidence {
  text: string
  /** Shown as a mark of its own, so that weak data never looks as strong as good data. */
  weak: boolean
}

export const UNCHECKED = 'Not yet checked at the source'

/** We know the numbers from a search result or an abstract, not from the source itself. */
function unchecked({ terpeneProfile, dominantSources }: Strain): boolean {
  // The first source is the one the order was taken from.
  const status = terpeneProfile?.verification ?? dominantSources?.[0]?.verification
  return status === 'search-snippet' || status === 'abstract'
}

/** The sample count of a measured strain, and a mark where the source was never opened. Empty for a checked order. */
export function evidenceOf(strain: Strain): Evidence[] {
  const measured = measurement(strain)
  const open = unchecked(strain)
  const notes: Evidence[] = []
  if (measured?.n === 1) notes.push({ text: `1 ${measured.basis === 'extract' ? 'extract' : 'flower'} tested`, weak: true })
  else if (measured?.n) notes.push({ text: `${measured.n} samples`, weak: false })
  else if (measured) notes.push({ text: 'Sample count not stated', weak: !open })
  if (open) notes.push({ text: UNCHECKED, weak: true })
  return notes
}

/** One sentence for numbers that are not amounts in flower. Null for ordinary results. */
export function readWithCare({ terpeneProfile }: Pick<Strain, 'terpeneProfile'>): string | null {
  if (!terpeneProfile) return null
  const basis = basisOf(terpeneProfile)
  if (basis === 'signal') return 'Read these as a rough guide: they are shares of the lab’s signal, not amounts.'
  return basis === 'extract' ? 'Measured in a pressed extract, not in the flower.' : null
}
