import type { Metadata } from 'next'
import timelineJson from '@data/timeline.json'
import { DEFAULT_STRAIN, type SlimLineage } from '@/components/history/slim'
import StrainAtlas from '@/components/StrainAtlas'
import { lineage, strains } from '@/lib/data'
import { erasByStrain, groupEras, type TimelineEvent } from '@/lib/eras'
import { layoutGenealogy } from '@/lib/genealogy'
import { project } from '@/lib/worldMap'
import { detailOf } from './detail'

export const metadata: Metadata = {
  title: 'History',
  description: 'The history of cannabis strains by era, on a world map and in one family tree, with a source for every link.',
}

const timeline = timelineJson as unknown as TimelineEvent[]
const eras = groupEras(timeline)
const layout = layoutGenealogy(lineage)
const eraOf = erasByStrain(lineage.nodes, eras)

/** The browser needs every name, place and link, but only one story at a time. */
const slim: SlimLineage = {
  nodes: lineage.nodes.map(({ id, name, kind, confidence, era, origin }) => ({
    id,
    name,
    kind,
    confidence,
    era,
    place: origin?.place ?? null,
    country: origin?.country ?? null,
    eras: eraOf.get(id) ?? [],
  })),
  edges: lineage.edges.map(({ parent, child, confidence }) => ({ parent, child, confidence })),
}
const profiled = strains.map(({ id }) => id)

const onMap = (items: { id: string; at: { lat: number | null; lon: number | null } | null }[]) =>
  items.flatMap(({ id, at }) => {
    const position = at?.lat != null && at.lon != null ? project(at.lon, at.lat) : null
    return position ? [{ id, x: position[0], y: position[1] }] : []
  })
const points = onMap(lineage.nodes.map(({ id, origin }) => ({ id, at: origin })))
const places = onMap(timeline.map(({ id, place }) => ({ id, at: place })))

type Props = { searchParams: Promise<{ strain?: string | string[] }> }

export default async function HistoryPage({ searchParams }: Props) {
  // Reading the address here puts the chosen strain in the server's HTML, so shared links work without JavaScript.
  const { strain } = await searchParams
  const chosen = lineage.nodes.find(({ id }) => id === strain)
  const firstDetail = detailOf(chosen?.id ?? DEFAULT_STRAIN) ?? detailOf(lineage.nodes[0]?.id ?? '')
  if (!firstDetail) return null
  return (
    <StrainAtlas lineage={slim} firstDetail={firstDetail} eras={eras} layout={layout} points={points} places={places} profiled={profiled}>
      <h1>Where strains come from</h1>
      <p>Scroll to follow the plant from its first farmers to today&rsquo;s crosses.</p>
      <ul>
        <li>
          <a href="#atlas">{chosen ? `See ${chosen.name} on the map` : 'Go to the strain map'}</a>
        </li>
        <li>
          <a href="#family">{chosen ? `See the family of ${chosen.name}` : 'Go to the family tree'}</a>
        </li>
      </ul>
    </StrainAtlas>
  )
}
