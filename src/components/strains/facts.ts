/** Small decisions about how a strain's facts are put into words. Pure, so they can be tested. */
import { normalise } from '@/lib/search'
import type { Confidence, EvidenceLevel, Strain } from '@/lib/types'

/** Other names worth telling. "AC/DC" for ACDC, or a part of "MAC (Miracle Alien Cookies)", only repeats the name. */
export function otherNames({ name, aliases }: Pick<Strain, 'name' | 'aliases'>): string[] {
  const known = new Set([name, ...name.split(/[()]/)].map(normalise))
  return aliases.filter((alias) => !known.has(normalise(alias)))
}

/** One sentence about how well the history is known. */
export const HISTORY_SUPPORT: Record<Confidence, string> = {
  documented: 'This history is documented.',
  'widely-reported': 'Many sources tell it this way, but we found no proof.',
  disputed: 'Sources disagree about this history.',
}

const STUDY: Record<EvidenceLevel, [one: string, many: string]> = {
  'systematic-review': ['systematic review', 'systematic reviews'],
  rct: ['human trial', 'human trials'],
  observational: ['observational study', 'observational studies'],
  animal: ['animal study', 'animal studies'],
  'in-vitro': ['lab study in cells', 'lab studies in cells'],
  review: ['narrative review', 'narrative reviews'],
  chemistry: ['chemical analysis', 'chemical analyses'],
}

/** "1 human trial", "4 animal studies". */
export const studyCount = (level: EvidenceLevel, count: number): string => `${count} ${STUDY[level][count === 1 ? 0 : 1]}`

/** What a warning is about. The first sentence on a subject is enough; the second only says it in other words. */
const SUBJECTS = [
  /signal/i,
  /(one|few|very few|all) (dried )?(flower|sample)|one dispensary|samples came from/i,
  /only six|quantified|amounts for only/i,
]
/** Said once for the whole page, next to the scores. */
const SAID_ONCE = /chemistry only, not effects/i

export function distinctCaveats(sentences: string[]): string[] {
  const covered = new Set<RegExp>()
  return sentences
    .flatMap((text) => text.split(/(?<=[.!?])\s+(?=[A-Z])/))
    .filter((sentence) => {
      if (SAID_ONCE.test(sentence)) return false
      const subjects = SUBJECTS.filter((subject) => subject.test(sentence))
      const repeats = subjects.length > 0 && subjects.every((subject) => covered.has(subject))
      subjects.forEach((subject) => covered.add(subject))
      return !repeats
    })
}
