import { childrenOf, parentsOf, type Tree, type TreeEdge } from './lineage'
import { textWidth } from './spread'
import type { Confidence } from './types'

/** Ids reachable from `id`, with the number of crosses between them. Safe on cyclic data. */
function distances(lineage: Tree, id: string, step: (tree: Tree, id: string) => { node: { id: string } }[]): Map<string, number> {
  const found = new Map([[id, 0]])
  const queue = [id]
  for (let current = queue.shift(); current !== undefined; current = queue.shift()) {
    for (const { node } of step(lineage, current)) {
      if (found.has(node.id)) continue
      found.set(node.id, (found.get(current) ?? 0) + 1)
      queue.push(node.id)
    }
  }
  found.delete(id)
  return found
}

export const ancestorDistances = (lineage: Tree, id: string) => distances(lineage, id, parentsOf)
export const descendantDistances = (lineage: Tree, id: string) => distances(lineage, id, childrenOf)

/** Name without a bracketed expansion, for tight spaces: "GSC (Girl Scout Cookies)" becomes "GSC". */
export const shortName = (name: string) => name.replace(/\s*\([^)]*\)\s*$/, '')

/** The data marks names that stand for a whole country as "(unspecified)", which is a note for editors, not a name. */
export const plainName = (name: string) => name.replace('(unspecified)', 'landrace (type not recorded)')

/** The opening of a story, whole sentences up to about `length` letters, and what is left. */
export function splitStory(story: string, length = 150): [string, string] {
  const sentences = story.split(/(?<=[.!?]['"\u2019\u201d]?)\s+(?=[A-Z'"\u2018\u201c])/)
  let end = 1
  while (end < sentences.length && sentences.slice(0, end + 1).join(' ').length <= length) end++
  return [sentences.slice(0, end).join(' '), sentences.slice(end).join(' ')]
}

/* ---------- How are two strains related? ---------- */

export interface Kinship {
  /** The strain both lines meet at: one of the two, or a shared ancestor. */
  meet: string
  /** Links from `a` up to `meet`, nearest first. Empty when `a` is the meeting point. */
  fromA: TreeEdge[]
  fromB: TreeEdge[]
  disputed: number
}

const DISPUTED_COST = 0.001

/** Shortest upward line from `id` to every ancestor; among equals, the one with fewest disputed links. */
function linesUp(lineage: Tree, id: string, allow: (edge: TreeEdge) => boolean) {
  const best = new Map<string, { cost: number; line: TreeEdge[] }>([[id, { cost: 0, line: [] }]])
  const open = new Set([id])
  while (open.size > 0) {
    const current = [...open].reduce((a, b) => (best.get(b)!.cost < best.get(a)!.cost ? b : a))
    open.delete(current)
    const here = best.get(current)!
    for (const { node, edge } of parentsOf(lineage, current)) {
      if (!allow(edge)) continue
      const cost = here.cost + 1 + (edge.confidence === 'disputed' ? DISPUTED_COST : 0)
      if (cost >= (best.get(node.id)?.cost ?? Infinity)) continue
      best.set(node.id, { cost, line: [...here.line, edge] })
      open.add(node.id)
    }
  }
  return best
}

/** Closest relationship between two strains, or null when no recorded line joins them. */
export function kinship(lineage: Tree, a: string, b: string, { skipDisputed = false } = {}): Kinship | null {
  const allow = (edge: TreeEdge) => !skipDisputed || edge.confidence !== 'disputed'
  const linesA = linesUp(lineage, a, allow)
  const linesB = linesUp(lineage, b, allow)
  let best: { cost: number; kin: Kinship } | null = null
  for (const [meet, { cost, line }] of linesA) {
    const other = linesB.get(meet)
    if (!other || (best && cost + other.cost >= best.cost)) continue
    const disputed = [...line, ...other.line].filter((edge) => edge.confidence === 'disputed').length
    best = { cost: cost + other.cost, kin: { meet, fromA: line, fromB: other.line, disputed } }
  }
  return best?.kin ?? null
}

/* ---------- Layered layout ---------- */

export interface GraphNode {
  id: string
  label: string
  layer: number
  /** Left edge of the label. */
  x: number
  /** Vertical centre. */
  y: number
  width: number
}

export interface GraphEdge {
  parent: string
  child: string
  confidence: Confidence
  d: string
}

export interface GraphLayout {
  width: number
  height: number
  layers: number
  /** Top of the block of strains without any recorded link, or null when there are none. */
  unlinkedTop: number | null
  nodes: GraphNode[]
  edges: GraphEdge[]
}

interface Slot {
  key: string
  layer: number
  /** Set for real strains; the rest only carry a long link past a column. */
  id: string | null
  up: Slot[]
  down: Slot[]
  order: number
  y: number
}

/** Size of the names in the drawing; the drawing's stylesheet uses the same. */
export const LABEL_SIZE = 13.5
const LABEL_PADDING = 26
const COLUMN_GAP = 52
const ROW = 27
const THREAD_ROW = 7
const SWEEPS = 24

const gapBetween = (a: Slot, b: Slot) => (a.id && b.id ? ROW : a.id || b.id ? (ROW + THREAD_ROW) / 2 : THREAD_ROW)

/** Closest positions to `wanted` that keep the order and the gaps (pool-adjacent-violators). */
export function settle(wanted: number[], gaps: number[]): number[] {
  const offsets = wanted.map(() => 0)
  for (let i = 1; i < wanted.length; i++) offsets[i] = offsets[i - 1]! + gaps[i - 1]!
  const blocks: { sum: number; count: number }[] = []
  wanted.forEach((value, i) => {
    blocks.push({ sum: value - offsets[i]!, count: 1 })
    while (blocks.length > 1) {
      const last = blocks.at(-1)!
      const before = blocks.at(-2)!
      if (before.sum / before.count <= last.sum / last.count) break
      before.sum += last.sum
      before.count += last.count
      blocks.pop()
    }
  })
  return blocks.flatMap(({ sum, count }) => Array<number>(count).fill(sum / count)).map((value, i) => value + offsets[i]!)
}

const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length

/** Links that would close a loop; the layout leaves them out of the layering. */
function backLinks(lineage: Tree): Set<TreeEdge> {
  const state = new Map<string, 'open' | 'done'>()
  const back = new Set<TreeEdge>()
  const visit = (id: string) => {
    state.set(id, 'open')
    for (const { node, edge } of childrenOf(lineage, id)) {
      if (state.get(node.id) === 'open') back.add(edge)
      else if (!state.has(node.id)) visit(node.id)
    }
    state.set(id, 'done')
  }
  for (const { id } of lineage.nodes) if (!state.has(id)) visit(id)
  return back
}

function layerOf(lineage: Tree, edges: TreeEdge[]): Map<string, number> {
  // The first column belongs to landraces: a cultivar with no recorded parents starts one further on.
  const hasParents = new Set(edges.map(({ child }) => child))
  const rootless = lineage.nodes.filter(({ id, kind }) => kind !== 'landrace' && !hasParents.has(id)).map(({ id }) => id)
  const layers = new Map(lineage.nodes.map(({ id }) => [id, rootless.includes(id) ? 1 : 0]))
  for (let changed = true; changed; ) {
    changed = false
    for (const { parent, child } of edges) {
      const least = layers.get(parent)! + 1
      if (layers.get(child)! < least) {
        layers.set(child, least)
        changed = true
      }
    }
  }
  // Then it moves next to its first offspring, which keeps its links short.
  for (const id of rootless) {
    const offspring = edges.filter(({ parent }) => parent === id).map(({ child }) => layers.get(child)!)
    if (offspring.length) layers.set(id, Math.min(...offspring) - 1)
  }
  return layers
}

function countCrossings(layers: Slot[][]): number {
  let crossings = 0
  for (const layer of layers) {
    const ends = layer.flatMap((slot) => slot.down.map((next) => next.order).sort((a, b) => a - b))
    for (let i = 0; i < ends.length; i++) for (let j = i + 1; j < ends.length; j++) if (ends[i]! > ends[j]!) crossings++
  }
  return crossings
}

/**
 * Sugiyama-style drawing, left to right: ancestors always sit left of their descendants.
 * Long links from one parent share a thread, so a landrace with twenty offspring draws one trunk, not twenty lines.
 */
export function layoutGenealogy(lineage: Tree): GraphLayout {
  const linked = new Set(lineage.edges.flatMap(({ parent, child }) => [parent, child]))
  const tree = layoutLinked({ ...lineage, nodes: lineage.nodes.filter(({ id }) => linked.has(id)) })
  const alone = lineage.nodes.filter(({ id }) => !linked.has(id)).sort((a, b) => a.name.localeCompare(b.name))
  if (alone.length === 0) return tree

  // Strains without a link go in rows under the tree, so they do not stretch its columns.
  const unlinkedTop = tree.height + ROW
  const labels = alone.map(({ id, name }) => ({ id, label: shortName(name), width: labelWidth(shortName(name)) }))
  const column = Math.max(...labels.map(({ width }) => width)) + 16
  const perRow = Math.max(1, Math.floor(Math.max(tree.width, column * 6) / column))
  const nodes = labels.map((label, i) => ({
    ...label,
    layer: 0,
    x: (i % perRow) * column,
    y: unlinkedTop + ROW * (1.4 + Math.floor(i / perRow)),
  }))
  return {
    ...tree,
    width: Math.max(tree.width, column * Math.min(perRow, alone.length)),
    height: nodes.at(-1)!.y + ROW,
    nodes: [...tree.nodes, ...nodes],
    unlinkedTop,
  }
}

const labelWidth = (label: string) => Math.round(textWidth(label, LABEL_SIZE) + LABEL_PADDING)

function layoutLinked(lineage: Tree): GraphLayout {
  const known = new Set(lineage.nodes.map(({ id }) => id))
  const back = backLinks(lineage)
  const edges = lineage.edges.filter((edge) => known.has(edge.parent) && known.has(edge.child) && !back.has(edge))
  const layerById = layerOf(lineage, edges)
  const depth = Math.max(0, ...layerById.values()) + 1

  const slots = new Map<string, Slot>()
  const slot = (key: string, layer: number, id: string | null) => {
    const found = slots.get(key) ?? { key, layer, id, up: [], down: [], order: 0, y: 0 }
    slots.set(key, found)
    return found
  }
  for (const { id } of lineage.nodes) slot(id, layerById.get(id)!, id)

  const routes = edges.map((edge) => {
    const start = layerById.get(edge.parent)!
    const end = layerById.get(edge.child)!
    const route = [slots.get(edge.parent)!]
    for (let layer = start + 1; layer < end; layer++) route.push(slot(`${edge.parent}@${layer}`, layer, null))
    route.push(slots.get(edge.child)!)
    route.slice(1).forEach((next, i) => {
      const previous = route[i]!
      if (previous.down.includes(next)) return
      previous.down.push(next)
      next.up.push(previous)
    })
    return { edge, route }
  })

  let layers = Array.from({ length: depth }, (_, layer) => [...slots.values()].filter((s) => s.layer === layer))
  const number = () => layers.forEach((layer) => layer.forEach((s, i) => (s.order = i)))
  number()

  // Order: move every slot towards the middle of its neighbours, back and forth, and keep the best result.
  let best = { crossings: countCrossings(layers), layers: layers.map((layer) => [...layer]) }
  for (let sweep = 0; sweep < SWEEPS; sweep++) {
    const downwards = sweep % 2 === 0
    const order = downwards ? layers.keys() : [...layers.keys()].reverse()
    for (const i of order) {
      const pull = new Map(
        layers[i]!.map((s) => {
          const near = downwards ? s.up : s.down
          return [s, near.length ? mean(near.map((n) => n.order / Math.max(1, layers[n.layer]!.length - 1))) : s.order / Math.max(1, layers[i]!.length - 1)]
        }),
      )
      layers[i]!.sort((a, b) => pull.get(a)! - pull.get(b)! || a.order - b.order)
      layers[i]!.forEach((s, order) => (s.order = order))
    }
    const crossings = countCrossings(layers)
    if (crossings < best.crossings) best = { crossings, layers: layers.map((layer) => [...layer]) }
  }
  layers = best.layers
  number()

  // Height: pull linked slots level with each other while keeping the order and the gaps.
  const gaps = layers.map((layer) => layer.slice(1).map((s, i) => gapBetween(layer[i]!, s)))
  const tallest = Math.max(0, ...gaps.map((g) => g.reduce((a, b) => a + b, 0)))
  layers.forEach((layer, i) => {
    const height = gaps[i]!.reduce((a, b) => a + b, 0)
    let y = (tallest - height) / 2
    layer.forEach((s, j) => {
      s.y = y
      y += gaps[i]![j] ?? 0
    })
  })
  for (let sweep = 0; sweep < SWEEPS; sweep++) {
    const order = sweep % 2 === 0 ? [...layers.keys()] : [...layers.keys()].reverse()
    for (const i of order) {
      const layer = layers[i]!
      const wanted = layer.map((s) => {
        const near = [...s.up, ...s.down]
        const target = near.length ? mean(near.map((n) => n.y)) : s.y
        return Math.min(tallest, Math.max(0, target))
      })
      settle(wanted, gaps[i]!).forEach((y, j) => (layer[j]!.y = y))
    }
  }
  const all = [...slots.values()]
  const top = Math.min(0, ...all.map(({ y }) => y))
  all.forEach((s) => (s.y += ROW - top))

  const names = new Map(lineage.nodes.map(({ id, name }) => [id, shortName(name)]))
  const widthOf = (id: string) => labelWidth(names.get(id)!)
  const columns: { x: number; width: number }[] = []
  layers.forEach((layer) => {
    const before = columns.at(-1)
    columns.push({
      x: before ? before.x + before.width + COLUMN_GAP : 0,
      width: Math.max(0, ...layer.map(({ id }) => (id ? widthOf(id) : 0))),
    })
  })

  const nodes = lineage.nodes.map(({ id }) => {
    const s = slots.get(id)!
    return { id, label: names.get(id)!, layer: s.layer, x: columns[s.layer]!.x, y: s.y, width: widthOf(id) }
  })
  const r = (n: number) => Math.round(n * 10) / 10
  return {
    width: r((columns.at(-1)?.x ?? 0) + (columns.at(-1)?.width ?? 0)),
    height: r(Math.max(0, ...all.map(({ y }) => y)) + ROW),
    layers: depth,
    unlinkedTop: null,
    nodes: nodes.map((n) => ({ ...n, y: r(n.y) })),
    edges: routes.map(({ edge, route }) => {
      let d = ''
      route.slice(1).forEach((next, i) => {
        const previous = route[i]!
        const column = columns[previous.layer]!
        const start = column.x + (previous.id ? widthOf(previous.id) : 0)
        const edgeOfColumn = column.x + column.width
        const end = columns[next.layer]!.x
        const bend = (end - edgeOfColumn) / 2
        if (i === 0) d += `M${r(start)} ${r(previous.y)}`
        d += `H${r(edgeOfColumn)}C${r(edgeOfColumn + bend)} ${r(previous.y)} ${r(end - bend)} ${r(next.y)} ${r(end)} ${r(next.y)}`
      })
      return { parent: edge.parent, child: edge.child, confidence: edge.confidence, d }
    }),
  }
}
