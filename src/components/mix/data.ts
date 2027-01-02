import { strains, terpenes } from '@/lib/data'
import { mixScore, mixOf, type MixStrain, POURS } from '@/lib/mix'
import { measurement } from '@/lib/strainTerpenes'

/** Server only. Strains with amounts measured in flower whose tests cover enough of the ten terpenes to be scored. */
export const mixStrains: MixStrain[] = strains
  .flatMap((strain) => {
    const data = measurement(strain)
    if (!data || data.basis !== 'flower') return []
    const source = strain.terpeneProfile?.sources?.[0]
    const { readings, trace, absent, n } = data
    const entry: MixStrain = {
      id: strain.id,
      name: strain.name,
      n,
      study: source ? { title: source.title, url: source.url } : null,
      data: { readings, trace, absent },
    }
    return mixScore(mixOf(entry), entry) === null ? [] : [entry]
  })
  .sort((a, b) => a.name.localeCompare(b.name, 'en'))

export interface Pour {
  id: string
  name: string
  /** What it smells like, two words at most. */
  smell: string
}

export const pours: Pour[] = POURS.map((id) => {
  const terpene = terpenes.find((one) => one.id === id)!
  return { id, name: terpene.name.replace('Beta-caryophyllene', 'Caryophyllene'), smell: terpene.aroma.slice(0, 2).join(', ') }
})
