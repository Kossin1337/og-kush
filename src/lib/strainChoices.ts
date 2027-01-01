import { terpeneWeights } from './strainTerpenes'
import type { Strain } from './types'

/** One answer in a StrainField. */
export interface StrainChoice {
  id: string
  name: string
  aliases: string[]
  /** Its leading terpene, for the colour behind the bloom. Null when there is no terpene data, and so no bloom. */
  lead: string | null
  /** Heading it stands under while the list is browsed. Choices of one group stand together. */
  group?: string
  /** A word or two next to it among search results, where there are no headings. */
  note?: string
}

export const leadOf = (strain: Strain): string | null => terpeneWeights(strain)?.weights[0]?.id ?? null

/** Strains by name. */
export const strainChoices = (strains: Strain[]): StrainChoice[] =>
  strains.map((strain) => ({ id: strain.id, name: strain.name, aliases: strain.aliases, lead: leadOf(strain) })).sort((a, b) => a.name.localeCompare(b.name, 'en'))

/** Puts the strains that get a score first. `partners` are the names they would be compared with. */
export const byScore = (choices: StrainChoice[], scored: (id: string) => boolean, partners: string): StrainChoice[] => {
  const marked = choices.map((choice) => {
    const can = scored(choice.id)
    return {
      ...choice,
      group: can ? `Can be scored${partners && ` with ${partners}`}` : `No score${partners && ` with ${partners}`}, only side by side`,
      note: can ? 'Can be scored' : 'No score',
    }
  })
  return [...marked.filter(({ id }) => scored(id)), ...marked.filter(({ id }) => !scored(id))]
}
