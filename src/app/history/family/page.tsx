import type { Metadata } from 'next'
import Family from '@/components/history/Family'
import { lineage, strains } from '@/lib/data'
import { layoutGenealogy, shortName } from '@/lib/genealogy'
import { chosenStrain, profiles, slim, terpeneNames, type StrainQuery } from '../data'

const layout = layoutGenealogy(lineage)

const opened = slim.edges.filter(({ check }) => check === 'opened').length

type Props = { searchParams: StrainQuery }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { chosen } = await chosenStrain(searchParams)
  return {
    title: chosen ? `${shortName(chosen.name)} family tree` : 'Strain family tree',
    description: `The parents and offspring of ${slim.nodes.length} cannabis strains in one family tree, with a source for every link.`,
    alternates: { canonical: '/history/family' },
    // A shared family shows its strain's poster.
    ...(chosen && strains.some(({ id }) => id === chosen.id) && { openGraph: { images: `/strains/${chosen.id}/opengraph-image` } }),
  }
}

export default async function FamilyPage({ searchParams }: Props) {
  const { firstDetail } = await chosenStrain(searchParams)
  return (
    <Family lineage={slim} firstDetail={firstDetail} layout={layout} profiles={profiles} terpeneNames={terpeneNames}>
      <div>
        <h1>Who came from whom</h1>
        <p>
          Pick a bloom to move through the tree. Much of this history was passed on by word of mouth, so each link says how
          well it is supported. For {opened} of the {slim.edges.length} links we opened a source and read it. The others are
          marked, because we have only seen them in search excerpts.
        </p>
      </div>
    </Family>
  )
}
