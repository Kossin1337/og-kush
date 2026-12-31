import { measurement, type Measurement } from './strainTerpenes'
import type { Strain } from './types'

/**
 * HOW TWO STRAINS ARE COMPARED
 *
 * Score = overlap of the two profiles = the sum, over shared terpenes, of the smaller of the two shares.
 * 1 means the same proportions, 0 means nothing in common. A score of 0.8 reads literally as "80 % of the
 * profile is the same". (It equals 1 minus the total variation distance, or Bray-Curtis on proportions.)
 *
 * Why shares and not amounts: studies use mg/g, µg/g or percent, on different bases. Dividing each profile by its
 * own total removes the unit. It also removes how strong a sample is, so the score says nothing about potency.
 *
 * Why overlap and not cosine or correlation: cosine is ruled by the largest terpene and puts nearly every
 * myrcene-led pair above 0.9, and correlation treats two shared absences as agreement. Overlap does neither.
 *
 * Amounts in flower, detector signal (% of peak area) and pressed extracts are different things: a detector answers
 * more strongly to some terpenes, and pressing loses the lightest ones. Profiles are scored only within one kind.
 *
 * Only terpenes that BOTH sources tested for count. A terpene is known to be tested when it has a value or when the
 * source lists it as not detected or below its limit (both count as zero). Any other terpene is unknown, not zero:
 * it is left out and both profiles are renormalised over what remains. If that throws away more than
 * 1 - MIN_COVERAGE of either profile, the comparison would describe a remnant, so there is no score.
 *
 * Rankings never get a score. An order without amounts fits very different profiles.
 *
 * The inputs are means of a few samples with wide spread, so small differences between scores mean nothing.
 */
export const MIN_SHARED_TERPENES = 5
export const MIN_COVERAGE = 0.85

export type Similarity =
  | { score: number; shared: string[]; leftOut: string[] }
  | { score: null; reason: 'not-measured' | 'different-basis' | 'too-little-in-common' }

const testedFor = ({ readings, trace, absent }: Measurement) =>
  new Set([...readings.map((r) => r.id), ...trace, ...absent])

export const similarity = (a: Strain, b: Strain): Similarity => overlap(measurement(a), measurement(b))

/** The same comparison on profiles that were already read. `null` stands for a strain without measured amounts. */
export function overlap(left: Measurement | null, right: Measurement | null): Similarity {
  if (!left || !right) return { score: null, reason: 'not-measured' }
  if (left.basis !== right.basis) return { score: null, reason: 'different-basis' }

  const testedRight = testedFor(right)
  const shared = [...testedFor(left)].filter((id) => testedRight.has(id))
  const shareOf = ({ readings }: Measurement, id: string) => readings.find((r) => r.id === id)?.share ?? 0
  const coverage = (m: Measurement) => shared.reduce((sum, id) => sum + shareOf(m, id), 0)
  const [coveredLeft, coveredRight] = [coverage(left), coverage(right)]
  if (shared.length < MIN_SHARED_TERPENES || Math.min(coveredLeft, coveredRight) < MIN_COVERAGE) {
    return { score: null, reason: 'too-little-in-common' }
  }

  const score = shared.reduce(
    (sum, id) => sum + Math.min(shareOf(left, id) / coveredLeft, shareOf(right, id) / coveredRight),
    0,
  )
  const leftOut = [...left.readings, ...right.readings].map((r) => r.id).filter((id) => !shared.includes(id))
  return { score: Math.min(1, score), shared, leftOut: [...new Set(leftOut)] }
}

export interface SimilarStrain {
  strain: Strain
  score: number
}

/** Measured strains with the most overlap first. Empty for ranking-only strains. */
export function mostSimilar(strain: Strain, all: Strain[], limit = 5): SimilarStrain[] {
  return all
    .flatMap((other) => {
      if (other.id === strain.id) return []
      const { score } = similarity(strain, other)
      return score === null ? [] : [{ strain: other, score }]
    })
    .sort((a, b) => b.score - a.score || a.strain.name.localeCompare(b.strain.name))
    .slice(0, limit)
}

/** Ranking-only strains whose sources list the same terpenes in the same order. A fact about the lists, not a score. */
export function sameOrder(strain: Strain, all: Strain[]): Strain[] {
  const order = (s: Strain) => (s.terpeneProfile ? '' : (s.dominantTerpenes ?? []).join('>'))
  const key = order(strain)
  return key ? all.filter((other) => other.id !== strain.id && order(other) === key) : []
}

/** The closest and the furthest measured pair, as starting points for comparing. */
export function extremePairs(all: Strain[]): { closest: [Strain, Strain]; furthest: [Strain, Strain] } | null {
  const pairs = all.flatMap((a, i) =>
    all.slice(i + 1).flatMap((b) => {
      const { score } = similarity(a, b)
      return score === null ? [] : [{ pair: [a, b] as [Strain, Strain], score }]
    }),
  )
  pairs.sort((x, y) => y.score - x.score)
  const [first, last] = [pairs[0], pairs[pairs.length - 1]]
  return first && last && first !== last ? { closest: first.pair, furthest: last.pair } : null
}
