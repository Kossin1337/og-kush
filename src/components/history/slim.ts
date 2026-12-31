import type { Tree, TreeEdge, TreeNode } from '@/lib/lineage'
import type { Source } from '@/lib/types'

/** Shown when the address names no strain. */
export const DEFAULT_STRAIN = 'og-kush'

/** What the browser gets for every strain. Stories and sources are fetched for one strain at a time. */
export interface SlimNode extends TreeNode {
  era: string | null
  place: string | null
  country: string | null
  /** Ids of the timeline eras it belongs to. Empty when undated. */
  eras: string[]
}

export type SlimLineage = Tree<SlimNode, TreeEdge>

/** The rest of one strain, served by /history/strain/<id>. */
export interface StrainDetail {
  id: string
  breeder: string | null
  story: string | null
  sources: Source[]
  /** Sources of each link to a parent or offspring, by the relative's id. */
  links: Record<string, Source[]>
}
