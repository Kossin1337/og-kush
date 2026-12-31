import type { Metadata } from 'next'
import timelineJson from '@data/timeline.json'
import { DEFAULT_STRAIN, type SlimLineage, type SlimProfile } from '@/components/history/slim'
import StrainAtlas from '@/components/StrainAtlas'
import { lineage, strains, terpenes } from '@/lib/data'
import { erasByStrain, groupEras, type TimelineEvent } from '@/lib/eras'
import { layoutGenealogy, shortName } from '@/lib/genealogy'
import { measurement, terpeneWeights } from '@/lib/strainTerpenes'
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
const strainOf = new Map(strains.map((strain) => [strain.id, strain]))

const leadOf = (id: string) => {
  const strain = strainOf.get(id)
  return (strain && terpeneWeights(strain)?.weights[0]?.id) ?? null
}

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
    lead: leadOf(id),
  })),
  edges: lineage.edges.map(({ parent, child, confidence }) => ({ parent, child, confidence })),
}

const profiles: Record<string, SlimProfile> = Object.fromEntries(
  strains.flatMap((strain) => {
    const measured = measurement(strain)
    if (!measured) return []
    const shares = measured.readings.map(({ id, share }) => ({ id, share: Math.round(share * 100) }))
    return [[strain.id, { shares, basis: measured.basis, n: measured.n }]]
  }),
)
const terpeneNames = Object.fromEntries([...terpenes.map(({ id, name }) => [id, name]), ['pinene', 'Pinene']])

const onMap = (items: { id: string; at: { lat: number | null; lon: number | null } | null }[]) =>
  items.flatMap(({ id, at }) => {
    const position = at?.lat != null && at.lon != null ? project(at.lon, at.lat) : null
    return position ? [{ id, x: position[0], y: position[1] }] : []
  })
const points = onMap(lineage.nodes.map(({ id, origin }) => ({ id, at: origin })))
const places = onMap(timeline.map(({ id, place }) => ({ id, at: place })))

type Props = { searchParams: Promise<{ strain?: string | string[] }> }

export default async function HistoryPage({ searchParams }: Props) {
  // The strain in the address is rendered in the server's HTML, so shared links work without JavaScript.
  const { strain } = await searchParams
  const chosen = lineage.nodes.find(({ id }) => id === strain)
  const firstDetail = detailOf(chosen?.id ?? DEFAULT_STRAIN) ?? detailOf(lineage.nodes[0]?.id ?? '')
  if (!firstDetail) return null
  return (
    <StrainAtlas
      lineage={slim}
      firstDetail={firstDetail}
      eras={eras}
      layout={layout}
      points={points}
      places={places}
      profiles={profiles}
      terpeneNames={terpeneNames}
    >
      <h1>
        <span>Where strains</span> <span>come from</span>
      </h1>
      <div>
        <p>
          {lineage.nodes.length} strains and {lineage.edges.length} links from parent to offspring. Scroll to follow the plant
          from its first farmers to today.
        </p>
        <ul>
          <li>
            <a href="#atlas">{chosen ? `${shortName(chosen.name)} on the map` : 'Strain map'}</a>
          </li>
          <li>
            <a href="#family">{chosen ? `${shortName(chosen.name)} family` : 'Family tree'}</a>
          </li>
        </ul>
      </div>
    </StrainAtlas>
  )
}
