import type { Strain } from './types'

export interface TerpeneWeights {
  weights: { id: string; weight: number }[]
  /** True when the source gave only an order, so weights are steps and not amounts. */
  ranked: boolean
}

export function terpeneWeights(strain: Strain): TerpeneWeights | null {
  const values = strain.terpeneProfile?.values
  if (values) {
    const weights = Object.entries(values)
      .filter(([, value]) => value > 0)
      .map(([id, weight]) => ({ id, weight }))
      .sort((a, b) => b.weight - a.weight)
    if (weights.length > 0) return { weights, ranked: false }
  }
  const order = strain.dominantTerpenes ?? []
  if (order.length === 0) return null
  return {
    weights: order.map((id, index) => ({ id, weight: order.length - index })),
    ranked: true,
  }
}
