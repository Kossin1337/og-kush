import { occurrence } from '@/components/terpenes/occurrence'
import type { Strain, Terpene } from '@/lib/types'

/** In an order that changes the colour as much as possible from one to the next. */
const ORDER = [
  'limonene', 'myrcene', 'beta-caryophyllene', 'linalool', 'terpinolene', 'alpha-pinene', 'ocimene', 'humulene',
  'beta-pinene', 'nerolidol', 'eucalyptol', 'farnesene',
]
/** As many strains as fit beside the words with a label each. */
const STRAINS = 3

export interface NoseStrain {
  id: string
  name: string
  /** Part of all terpenes measured, in whole percent. */
  share: number
  /** How many flowers the share is an average of. */
  samples: number
  /** How the strain itself is said to smell. Often not like the terpene. */
  aromas: string[]
  /** The word of its terpene is among them. */
  matches: boolean
}

export interface NoseSmell {
  /** Terpene. */
  id: string
  name: string
  word: string
  also: string[]
  /** Measured in flower. Those said to smell of the word come first, then the largest shares. */
  strains: NoseStrain[]
}

/** Detector signal and pressed extracts cannot be ranked next to amounts in flower. */
const completeFor = (id: string, word: string | undefined, strains: Strain[]): NoseStrain[] =>
  occurrence(id, strains).measured.flatMap(({ strain, share, samples, basis }) =>
    basis === 'flower' && samples && strain.aromas?.length
      ? [{ id: strain.id, name: strain.name, share: Math.round(share * 100), samples, aromas: strain.aromas, matches: strain.aromas.some((aroma) => aroma === word) }]
      : [],
  )

/** The smells on the home page, and how many strains could be compared for them. */
export function noseData(terpenes: Terpene[], strains: Strain[]): { smells: NoseSmell[]; compared: number } {
  /** Each word once: the first smell of a terpene that no terpene before it in the data has used. */
  const words = new Map<string, string>()
  for (const { id, aroma } of terpenes) {
    const word = aroma.find((smell) => ![...words.values()].includes(smell))
    if (word && ORDER.includes(id)) words.set(id, word)
  }
  const all = ORDER.map((id) => ({ id, strains: completeFor(id, words.get(id), strains) }))
  const smells = all.flatMap(({ id, strains: complete }) => {
    const terpene = terpenes.find((one) => one.id === id)
    const word = words.get(id)
    const most = complete
      .filter(({ share }, index) => share >= 5 || index === 0)
      .sort((a, b) => Number(b.matches) - Number(a.matches))
      .slice(0, STRAINS)
    // One strain shows nothing about a smell.
    return terpene && word && most.length > 1 ? [{ id, name: terpene.name, word, also: terpene.alsoFoundIn.slice(0, 2), strains: most }] : []
  })
  return { smells, compared: new Set(all.flatMap((one) => one.strains.map(({ id }) => id))).size }
}
