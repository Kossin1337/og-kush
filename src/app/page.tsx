import { TOPIC_PAGES, topicHref } from '@/lib/topicPages'
import GalaxyTeaser from '@/components/galaxy/GalaxyTeaser'
import Crowd from '@/components/home/Crowd'
import Heap from '@/components/home/Heap'
import Hero from '@/components/home/Hero'
import Nose, { type Smell } from '@/components/home/Nose'
import Tray from '@/components/home/Tray'
import { noseData } from '@/components/home/noseData'
import { humanTrials } from '@/components/home/trials'
import { planetData } from '@/components/home/planetData'
import Planet from '@/components/home/Planet'
import MoleculeSketch from '@/components/molecule/MoleculeSketch'
import { guides } from '@/components/learn/guides'
import { lineage, papers, strains, terpenes } from '@/lib/data'
import { toCard } from '@/lib/strainCards'
import { moleculeFor } from '@/lib/molecules'
import { STRAIN_COUNTS, STRAIN_COUNTS_TEXT } from '@/lib/strainCounts'
import { terpeneWeights } from '@/lib/strainTerpenes'

const EXAMPLE = 'og-kush'
/** Well-known names, picked by hand. Not a ranking. */
const FAMOUS = [
  'jack-herer', 'gelato', 'girl-scout-cookies', 'blue-dream', 'sour-diesel', 'granddaddy-purple', 'northern-lights',
  'white-widow', 'super-lemon-haze', 'gorilla-glue-4', 'chemdog', 'wedding-cake', 'ak-47', 'og-kush',
]
const SMELLS = ['citrus', 'pine', 'earthy', 'sweet', 'diesel', 'skunky']

const planet = planetData(lineage, new Set(strains.map(({ id }) => id)))
const cards = strains.flatMap((strain) => toCard(strain, terpenes) ?? [])
const nose = noseData(terpenes, strains)
const smells: Smell[] = nose.smells.flatMap((smell) => {
  const molecule = moleculeFor(smell.id)
  return molecule ? [{ ...smell, sketch: <MoleculeSketch molecule={molecule} /> }] : []
})
/** One of each kind of result, told one by one. */
const TOLD = ['thiele-2018-lennox-gastaut', 'bonn-miller-2021-ptsd', 'florian-2025-cbd-liver', 'spindle-2024-limonene-thc', 'johnson-2023-myrcene-driving']
const trials = humanTrials(papers)

export default function Home() {
  const example = strains.find(({ id }) => id === EXAMPLE)!
  const data = terpeneWeights(example)!
  const total = data.weights.reduce((sum, { weight }) => sum + weight, 0)
  const legend = data.weights.slice(0, 6).map(({ id, weight }) => ({
    id,
    name: terpenes.find((terpene) => terpene.id === id)?.name ?? id,
    share: Math.round((weight / total) * 100),
  }))

  return (
    <>
      <Hero
        strains={strains.map(({ id, name, aliases }) => ({ id, name, aliases }))}
        smells={SMELLS}
        example={{ id: example.id, name: example.name, data, legend }}
      />

      <Tray counts={STRAIN_COUNTS_TEXT} total={STRAIN_COUNTS.profiles} strains={FAMOUS.flatMap((id) => cards.find((card) => card.id === id) ?? [])} />

      <GalaxyTeaser />

      <Nose smells={smells} compared={nose.compared} measured={STRAIN_COUNTS.measured} />

      <Planet data={planet} profiles={STRAIN_COUNTS.profiles} />

      <Crowd trials={trials} featured={TOLD} papers={papers.length} topics={TOPIC_PAGES.map(({ slug, name }) => ({ href: topicHref(slug), name }))} guides={guides.length} />

      <Heap strains={strains.map(({ id, name }) => ({ id, name }))} />
    </>
  )
}
