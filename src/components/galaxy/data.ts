import { strains, terpenes } from '@/lib/data'
import { buildGalaxy } from '@/lib/galaxy'
import { WORD_BOXES } from './words'

/** Server only: worked out once per build, so browsers receive finished places and not the research files. */
export const galaxy = buildGalaxy(strains, terpenes, WORD_BOXES)
