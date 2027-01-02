import type { Metadata } from 'next'
import { mixStrains, pours } from '@/components/mix/data'
import MixView from '@/components/mix/MixView'
import { strains } from '@/lib/data'
import { mixOf, readMix } from '@/lib/mix'
import { strainChoices } from '@/lib/strainChoices'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export const metadata: Metadata = {
  title: 'Mix a bud',
  description: `Pour terpenes into a 3D cannabis bud and see which of ${mixStrains.length} lab-tested strains comes closest, or guess a mystery strain from its colours.`,
  alternates: { canonical: '/mix' },
}

const START = 'og-kush'

export default async function MixPage({ searchParams }: Props) {
  const { mix, seed, from } = readMix(await searchParams)
  const strain = mixStrains.find(({ id }) => id === from) ?? mixStrains.find(({ id }) => id === START) ?? mixStrains[0]!
  const ids = new Set(mixStrains.map(({ id }) => id))
  return (
    <MixView
      // A link to another mix starts afresh.
      key={`${mix} ${from} ${seed}`}
      strains={mixStrains}
      choices={strainChoices(strains.filter(({ id }) => ids.has(id)))}
      pours={pours}
      initial={mix ? { mix, seed, picked: null } : { mix: mixOf(strain), seed, picked: strain.id }}
    />
  )
}
