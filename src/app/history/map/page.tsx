import type { Metadata } from 'next'
import StrainMap from '@/components/history/StrainMap'
import { shortName } from '@/lib/genealogy'
import { chosenStrain, eras, points, slim, type StrainQuery } from '../data'

type Props = { searchParams: StrainQuery }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { chosen } = await chosenStrain(searchParams)
  return {
    title: chosen ? `${shortName(chosen.name)} on the strain map` : 'Strain map',
    description: `${points.length} cannabis strains on a world map, at the place where sources say each one began, with lines from parent to offspring.`,
    alternates: { canonical: '/history/map' },
  }
}

export default async function StrainMapPage({ searchParams }: Props) {
  const { firstDetail } = await chosenStrain(searchParams)
  return (
    <StrainMap lineage={slim} firstDetail={firstDetail} eras={eras.map(({ id, name }) => ({ id, name }))} points={points}>
      <div>
        <h1>{points.length} strains with a known home</h1>
        <p>
          Where the other {slim.nodes.length - points.length} began, we could not find out. They are{' '}
          <a href="#not-on-the-map">listed below the map</a>.
        </p>
      </div>
    </StrainMap>
  )
}
