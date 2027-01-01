import timelineJson from '@data/timeline.json'
import { checkOf, countClaims } from '@/components/history/check'
import { DEFAULT_STRAIN, type SlimLineage, type SlimProfile } from '@/components/history/slim'
import { lineage, strains, terpenes } from '@/lib/data'
import { erasByStrain, groupEras, type TimelineEvent } from '@/lib/eras'
import { plainName } from '@/lib/genealogy'
import { leadOf } from '@/lib/strainChoices'
import { measurement } from '@/lib/strainTerpenes'
import { project } from '@/lib/worldMap'
import { detailOf } from './detail'

/** What the three history pages share, built once on the server. */

const timeline = timelineJson as unknown as TimelineEvent[]
export const eras = groupEras(timeline)

/** How many claims rest on a source that we opened: what the pages say about themselves. */
export const claims = {
  events: countClaims(timeline),
  strains: countClaims(lineage.nodes),
  links: countClaims(lineage.edges),
  all: countClaims([...timeline, ...lineage.nodes, ...lineage.edges]),
}

const eraOf = erasByStrain(lineage.nodes, eras)
const strainOf = new Map(strains.map((strain) => [strain.id, strain]))

/** The browser needs every name, place and link, but only one story at a time. */
export const slim: SlimLineage = {
  nodes: lineage.nodes.map(({ id, name, kind, confidence, era, origin }) => ({
    id,
    name: plainName(name),
    aliases: strainOf.get(id)?.aliases ?? [],
    kind,
    confidence,
    era,
    place: origin?.place ?? null,
    country: origin?.country ?? null,
    eras: eraOf.get(id) ?? [],
    lead: strainOf.has(id) ? leadOf(strainOf.get(id)!) : null,
  })),
  edges: lineage.edges.map(({ parent, child, confidence, sources }) => ({ parent, child, confidence, check: checkOf(sources) })),
}

export const profiles: Record<string, SlimProfile> = Object.fromEntries(
  strains.flatMap((strain) => {
    const measured = measurement(strain)
    if (!measured) return []
    const shares = measured.readings.map(({ id, share }) => ({ id, share: Math.round(share * 100) }))
    return [[strain.id, { shares, basis: measured.basis, n: measured.n }]]
  }),
)
export const terpeneNames: Record<string, string> = Object.fromEntries([...terpenes.map(({ id, name }) => [id, name]), ['pinene', 'Pinene']])

const onMap = (items: { id: string; at: { lat: number | null; lon: number | null } | null }[]) =>
  items.flatMap(({ id, at }) => {
    const position = at?.lat != null && at.lon != null ? project(at.lon, at.lat) : null
    return position ? [{ id, x: position[0], y: position[1] }] : []
  })
export const points = onMap(lineage.nodes.map(({ id, origin }) => ({ id, at: origin })))
export const places = onMap(timeline.map(({ id, place }) => ({ id, at: place })))

export type StrainQuery = Promise<{ strain?: string | string[] }>

/** The strain in the address, rendered in the server's HTML so that shared links work without JavaScript. */
export async function chosenStrain(query: StrainQuery) {
  const { strain } = await query
  const chosen = slim.nodes.find(({ id }) => id === strain) ?? null
  return { chosen, firstDetail: detailOf(chosen?.id ?? DEFAULT_STRAIN)! }
}
