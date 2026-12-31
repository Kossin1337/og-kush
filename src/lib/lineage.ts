import type { Lineage, LineageEdge, LineageNode } from './types'

export interface Relative {
  node: LineageNode
  edge: LineageEdge
}

function relatives(lineage: Lineage, id: string, from: 'parent' | 'child'): Relative[] {
  const to = from === 'parent' ? 'child' : 'parent'
  return lineage.edges.flatMap((edge) => {
    if (edge[from] !== id) return []
    const node = lineage.nodes.find((n) => n.id === edge[to])
    return node ? [{ node, edge }] : []
  })
}

export const parentsOf = (lineage: Lineage, id: string) => relatives(lineage, id, 'child')
export const childrenOf = (lineage: Lineage, id: string) => relatives(lineage, id, 'parent')

/** Every ancestor id, nearest first. Safe on cyclic data. */
export function ancestorsOf(lineage: Lineage, id: string): string[] {
  const seen = new Set<string>([id])
  const queue = [id]
  const found: string[] = []
  for (let current = queue.shift(); current !== undefined; current = queue.shift()) {
    for (const { node } of parentsOf(lineage, current)) {
      if (seen.has(node.id)) continue
      seen.add(node.id)
      found.push(node.id)
      queue.push(node.id)
    }
  }
  return found
}
