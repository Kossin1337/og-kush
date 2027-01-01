import type { Tree, TreeEdge, TreeNode } from '@/lib/lineage'
import type { Basis } from '@/lib/strainTerpenes'
import type { Source } from '@/lib/types'
import type { Check } from './check'

/** Shown when the address names no strain. */
export const DEFAULT_STRAIN = 'og-kush'

/** What the browser gets for every strain. Stories and sources are fetched for one strain at a time. */
export interface SlimNode extends TreeNode {
  /** Nicknames, for finding it. */
  aliases: string[]
  era: string | null
  place: string | null
  country: string | null
  /** Ids of the timeline eras it belongs to, oldest first. Empty when undated. */
  eras: string[]
  /** Its leading terpene. Set for strains with terpene data, which are the ones with a page and a bloom. */
  lead: string | null
}

export interface SlimEdge extends TreeEdge {
  /** The best check among the sources of this link. */
  check: Check | null
}

export type SlimLineage = Tree<SlimNode, SlimEdge>

/** Measured terpenes of one strain, for comparing a cross with its parents. */
export interface SlimProfile {
  /** Whole percentages of all measured terpenes, largest first. */
  shares: { id: string; share: number }[]
  basis: Basis
  n: number | null
}

/** The rest of one strain, served by /history/strain/<id>. */
export interface StrainDetail {
  id: string
  breeder: string | null
  story: string | null
  sources: Source[]
  /** Sources of each link to a parent or offspring, by the relative's id. */
  links: Record<string, Source[]>
}
