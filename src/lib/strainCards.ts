import { leadsInCbd } from './potency'
import { terpeneWeights, UNKNOWN_PINENE } from './strainTerpenes'
import type { Strain, Terpene } from './types'

/** What a strain card shows. Small and plain, so it can be handed to client components. */
export interface StrainCardData {
  id: string
  name: string
  type: string | null
  aromas: string[]
  /** A source gives it more CBD than THC. Left out when THC leads and when nobody says. */
  cbd?: true
  /** Largest first, at most three. `share` is a whole percentage, or null when the source gave only an order. */
  top: { id: string; name: string; share: number | null }[]
}

export function toCard(strain: Strain, terpenes: readonly Pick<Terpene, 'id' | 'name'>[]): StrainCardData | null {
  const data = terpeneWeights(strain)
  if (!data) return null
  const total = data.weights.reduce((sum, { weight }) => sum + weight, 0)
  return {
    id: strain.id,
    name: strain.name,
    type: strain.type,
    aromas: (strain.aromas ?? []).slice(0, 3),
    ...(leadsInCbd(strain) ? { cbd: true as const } : {}),
    top: data.weights.slice(0, 3).map(({ id, weight }) => ({
      id,
      name: terpenes.find((terpene) => terpene.id === id)?.name ?? UNKNOWN_PINENE,
      share: data.ranked ? null : Math.round((weight / total) * 100),
    })),
  }
}
