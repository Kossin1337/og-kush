import type { StrainDetail } from '@/components/history/slim'
import { lineage } from '@/lib/data'
import { childrenOf, parentsOf } from '@/lib/lineage'

/** Everything about one strain that is not sent for all strains at once. */
export function detailOf(id: string): StrainDetail | null {
  const node = lineage.nodes.find((item) => item.id === id)
  if (!node) return null
  const relatives = [...parentsOf(lineage, id), ...childrenOf(lineage, id)]
  return {
    id,
    breeder: node.breeder,
    story: node.story,
    sources: node.sources,
    links: Object.fromEntries(relatives.map((relative) => [relative.node.id, relative.edge.sources])),
  }
}
