import { TOPIC_PAGES, topicHref } from '@/lib/topicPages'
import GalaxyTeaser from '@/components/galaxy/GalaxyTeaser'
import Crowd from '@/components/home/Crowd'
import Heap from '@/components/home/Heap'
import Hero from '@/components/home/Hero'
import Nose, { type Smell } from '@/components/home/Nose'
import Questions from '@/components/home/Questions'
import Tray from '@/components/home/Tray'
import { humanTrials } from '@/components/home/trials'
import { planetData } from '@/components/home/planetData'
import Planet from '@/components/home/Planet'
import MoleculeSketch from '@/components/molecule/MoleculeSketch'
import { occurrence } from '@/components/terpenes/occurrence'
import { lineage, papers, strains, terpenes } from '@/lib/data'
import { toCard } from '@/lib/strainCards'
import { moleculeFor } from '@/lib/molecules'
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
/** In an order that changes the colour as much as possible from one to the next. */
const NOSE = [
  'limonene', 'myrcene', 'beta-caryophyllene', 'linalool', 'terpinolene', 'alpha-pinene', 'ocimene', 'humulene',
  'beta-pinene', 'nerolidol', 'eucalyptol', 'farnesene',
]
/** Each word once: the first smell of a terpene that no terpene before it in the data has used. */
const words = new Map<string, string>()
for (const { id, aroma } of terpenes) {
  const word = aroma.find((smell) => ![...words.values()].includes(smell))
  if (word && NOSE.includes(id)) words.set(id, word)
}
/** Detector signal and pressed extracts cannot be ranked next to amounts in flower. */
const complete = (id: string) =>
  occurrence(id, strains).measured.flatMap(({ strain, share, samples, basis }) =>
    basis === 'flower' && samples && strain.aromas?.length
      ? { id: strain.id, name: strain.name, share: Math.round(share * 100), samples, aromas: strain.aromas }
      : [],
  )
const smells: Smell[] = NOSE.flatMap((id) => {
  const terpene = terpenes.find((one) => one.id === id)
  const molecule = moleculeFor(id)
  const word = words.get(id)
  if (!terpene || !molecule || !word) return []
  return {
    id,
    name: terpene.name,
    word,
    also: terpene.alsoFoundIn.slice(0, 2),
    strains: complete(id)
      .slice(0, 4)
      .filter(({ share }, index) => share >= 5 || index === 0),
    sketch: <MoleculeSketch molecule={molecule} />,
  }
  // One strain shows nothing about a smell.
}).filter((smell) => smell.strains.length > 1)
const completeStrains = new Set(NOSE.flatMap((id) => complete(id).map((strain) => strain.id))).size
/** One of each kind of result, told one by one. */
const TOLD = ['devinsky-2017-dravet', 'bonn-miller-2021-ptsd', 'florian-2025-cbd-liver', 'spindle-2024-limonene-thc', 'johnson-2023-myrcene-driving']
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

      <Tray total={strains.length} strains={FAMOUS.flatMap((id) => cards.find((card) => card.id === id) ?? [])} />

      <GalaxyTeaser />

      <Nose smells={smells} complete={completeStrains} example="linalool" />

      <Planet data={planet} profiles={strains.length} />

      <Crowd trials={trials} featured={TOLD} papers={papers.length} topics={TOPIC_PAGES.map(({ slug, name }) => ({ href: topicHref(slug), name }))} />

      <Questions />

      <Heap strains={strains.map(({ id, name }) => ({ id, name }))} />
    </>
  )
}
