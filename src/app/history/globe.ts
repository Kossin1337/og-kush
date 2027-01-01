import { checkOf } from '@/components/history/check'
import type { Cross, GlobeData } from '@/components/history/globe/data'
import { COUNTRY_HOMES, SCENES } from '@/components/history/story'
import { lineage } from '@/lib/data'
import { shortName } from '@/lib/genealogy'
import { eras, slim } from './data'
import { detailOf } from './detail'

/** What the story's planet needs, and no more: who stands where since when, and the crossings it shows. */

const slimOf = new Map(slim.nodes.map((node) => [node.id, node]))
const homeOf = (id: string) => {
  const origin = lineage.nodes.find((node) => node.id === id)?.origin
  return origin?.lat != null && origin.lon != null ? { lon: Math.round(origin.lon * 10) / 10, lat: Math.round(origin.lat * 10) / 10 } : null
}

const planted = slim.nodes.flatMap((node) => {
  const home = homeOf(node.id)
  const era = node.kind === 'landrace' ? 1 : eras.findIndex(({ id }) => id === node.eras[0])
  return home && era >= 0 ? [{ id: node.id, ...home, era, bloom: node.lead !== null }] : []
})
const at = new Map(planted.map(({ id }, index) => [id, index]))

export const globe: GlobeData = {
  planted,
  links: lineage.edges.flatMap(({ parent, child, confidence, sources }) => {
    const [from, to] = [at.get(parent), at.get(child)]
    if (from === undefined || to === undefined || checkOf(sources) !== 'opened') return []
    const [a, b] = [planted[from]!, planted[to]!]
    return Math.hypot(a.lon - b.lon, a.lat - b.lat) > 8 ? [{ from, to, unsure: confidence === 'disputed' }] : []
  }),
}

export const crosses: Record<string, Cross> = Object.fromEntries(
  SCENES.flatMap((scene) => {
    if (scene.kind !== 'cross') return []
    const child = slimOf.get(scene.child)!
    const detail = detailOf(scene.child)!
    return [
      [
        scene.child,
        {
          id: child.id,
          name: shortName(child.name),
          lead: child.lead,
          when: child.era!,
          where: [child.place, child.country].filter(Boolean).join(', '),
          home: homeOf(child.id)!,
          confidence: child.confidence,
          story: detail.story ?? '',
          sources: detail.sources,
          parents: scene.parents.map((id) => {
            const node = slimOf.get(id)!
            const edge = lineage.edges.find(({ parent, child: to }) => parent === id && to === scene.child)!
            return { id, name: shortName(node.name), lead: node.lead, home: homeOf(id) ?? COUNTRY_HOMES[id] ?? null, confidence: edge.confidence, sources: edge.sources }
          }),
        },
      ],
    ]
  }),
)
