import type { Confidence, LineageEdge, LineageNode } from './types'

/** The least a family tree needs. The full Lineage fits it, and so does the slim copy sent to the browser. */
export interface TreeNode {
  id: string
  name: string
  kind: LineageNode['kind']
  confidence: Confidence
}
export type TreeEdge = Pick<LineageEdge, 'parent' | 'child' | 'confidence'>
export interface Tree<N extends TreeNode = TreeNode, E extends TreeEdge = TreeEdge> {
  nodes: N[]
  edges: E[]
}

export interface Relative<N extends TreeNode = LineageNode, E extends TreeEdge = LineageEdge> {
  node: N
  edge: E
}

function relatives<N extends TreeNode, E extends TreeEdge>(tree: Tree<N, E>, id: string, from: 'parent' | 'child'): Relative<N, E>[] {
  const to = from === 'parent' ? 'child' : 'parent'
  return tree.edges.flatMap((edge) => {
    if (edge[from] !== id) return []
    const node = tree.nodes.find((n) => n.id === edge[to])
    return node ? [{ node, edge }] : []
  })
}

export const parentsOf = <N extends TreeNode, E extends TreeEdge>(lineage: Tree<N, E>, id: string) => relatives(lineage, id, 'child')
export const childrenOf = <N extends TreeNode, E extends TreeEdge>(lineage: Tree<N, E>, id: string) => relatives(lineage, id, 'parent')

/** Every ancestor id, nearest first. Safe on cyclic data. */
export function ancestorsOf(lineage: Tree, id: string): string[] {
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
