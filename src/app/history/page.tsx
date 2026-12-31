import type { Metadata } from 'next'
import { Suspense } from 'react'
import StrainAtlas from '@/components/StrainAtlas'
import { lineage, strains } from '@/lib/data'
import { spreadPoints } from '@/lib/spread'
import { landPath, project } from '@/lib/worldMap'
import page from '@/styles/page.module.scss'

export const metadata: Metadata = {
  title: 'History',
  description: 'A world map and family tree of cannabis strains, from landraces to modern crosses.',
}

export default function HistoryPage() {
  const located = lineage.nodes.flatMap((node) => {
    const { lat, lon } = node.origin ?? {}
    const position = lat != null && lon != null ? project(lon, lat) : null
    return position ? [{ id: node.id, x: position[0], y: position[1] }] : []
  })
  return (
    <>
      <header className={page.intro}>
        <h1>Where strains come from</h1>
        <p>
          Pick a strain to see its ancestors on the map and walk its family tree. Much strain history was passed on by word
          of mouth, so each link says how well it is supported.
        </p>
      </header>
      <div className={page.body}>
        <Suspense>
          <StrainAtlas lineage={lineage} land={landPath} points={spreadPoints(located)} profiled={strains.map(({ id }) => id)} />
        </Suspense>
      </div>
    </>
  )
}
