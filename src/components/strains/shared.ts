/** Strains that share their leading terpenes, for profiles without comparable amounts. Never a percentage. */
import { orderOverlap, orderWeights } from '@/lib/galaxy'
import { terpeneWeights } from '@/lib/strainTerpenes'
import type { Strain } from '@/lib/types'

export interface SharedTop {
  strain: Strain
  /** "same order", "same terpenes" or "2 in common", as in the galaxy. */
  label: string
}

const orderOf = (strain: Strain) => orderWeights(terpeneWeights(strain)?.weights.map(({ id }) => id) ?? [])

function labelOf(a: Map<string, number>, b: Map<string, number>): string {
  const [left, right] = [[...a.keys()], [...b.keys()]]
  if (left.join() === right.join()) return 'same order'
  const shared = left.filter((id) => b.has(id)).length
  return shared === left.length && shared === right.length ? 'same terpenes' : `${shared} in common`
}

/** The same strains the galaxy lists: orders are compared with orders, a lab result without a match with all. */
export function sharedTop(strain: Strain, all: Strain[], limit = 5): SharedTop[] {
  const own = orderOf(strain)
  return all
    .filter((other) => other.id !== strain.id && (strain.terpeneProfile || !other.terpeneProfile))
    .map((other) => ({ other, order: orderOf(other) }))
    .map(({ other, order }) => ({ other, order, overlap: orderOverlap(own, order) }))
    .filter(({ overlap }) => overlap > 0)
    .sort((a, b) => b.overlap - a.overlap || a.other.name.localeCompare(b.other.name, 'en'))
    .slice(0, limit)
    .map(({ other, order }) => ({ strain: other, label: labelOf(own, order) }))
}
