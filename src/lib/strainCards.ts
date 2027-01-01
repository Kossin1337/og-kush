import { terpeneWeights } from './strainTerpenes'
import type { Strain, Terpene } from './types'

/** What a strain card shows. Small and plain, so it can be handed to client components. */
export interface StrainCardData {
  id: string
  name: string
  type: string | null
  aromas: string[]
  /** Largest first, at most three. `share` is a whole percentage, or null when the source gave only an order. */
  top: { id: string; name: string; share: number | null }[]
}

const GENERIC_PINENE = 'Pinene (type not stated)'

export function toCard(strain: Strain, terpenes: readonly Pick<Terpene, 'id' | 'name'>[]): StrainCardData | null {
  const data = terpeneWeights(strain)
  if (!data) return null
  const total = data.weights.reduce((sum, { weight }) => sum + weight, 0)
  return {
    id: strain.id,
    name: strain.name,
    type: strain.type,
    aromas: (strain.aromas ?? []).slice(0, 3),
    top: data.weights.slice(0, 3).map(({ id, weight }) => ({
      id,
      name: terpenes.find((terpene) => terpene.id === id)?.name ?? GENERIC_PINENE,
      share: data.ranked ? null : Math.round((weight / total) * 100),
    })),
  }
}
