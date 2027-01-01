import { lineage, strains } from './data'
import { measurement } from './strainTerpenes'

/**
 * The three sizes of our collection, each part of the one before it. Pages that count strains take the number and the
 * words from here: a "name" is in the family tree, and "measured" means that a lab gave amounts.
 */
export const STRAIN_COUNTS = {
  names: lineage.nodes.length,
  profiles: strains.length,
  measured: strains.filter((strain) => measurement(strain)).length,
}

export const STRAIN_COUNTS_TEXT = `We know ${STRAIN_COUNTS.names} names: ${STRAIN_COUNTS.profiles} with a terpene profile, ${STRAIN_COUNTS.measured} of those measured in a lab.`
