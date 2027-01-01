/** Small decisions about how a strain's facts are put into words. Pure, so they can be tested. */
import { normalise } from '@/lib/search'
import type { Confidence, EvidenceLevel, Strain, Terpene } from '@/lib/types'

/** Other names worth telling. "AC/DC" for ACDC, or a part of "MAC (Miracle Alien Cookies)", only repeats the name. */
export function otherNames({ name, aliases }: Pick<Strain, 'name' | 'aliases'>): string[] {
  const known = new Set([name, ...name.split(/[()]/)].map(normalise))
  return aliases.filter((alias) => !known.has(normalise(alias)))
}

/** "MAC" for "MAC (Miracle Alien Cookies)". The full name stands in the title, and the short one is enough after it. */
export const shortName = (name: string): string => name.replace(/\s*\([^)]*\)$/, '')

/** One sentence about how well the history is known. */
export const HISTORY_SUPPORT: Record<Confidence, string> = {
  documented: 'This history is documented.',
  'widely-reported': 'Many sources tell it this way, but we found no proof.',
  disputed: 'Sources disagree about this history.',
}

const IN_PEOPLE: EvidenceLevel[] = ['systematic-review', 'rct', 'observational']

/** Whether we list a study in people: of the terpene itself, only of a mixture that holds it, or none. */
export function testedInPeople({ evidence }: Pick<Terpene, 'evidence'>): 'itself' | 'mixture' | 'none' {
  const found = evidence.filter(({ evidenceLevel }) => IN_PEOPLE.includes(evidenceLevel))
  if (found.length === 0) return 'none'
  return found.every(({ mixture }) => mixture) ? 'mixture' : 'itself'
}

/** Research notes say how we read a source. Visitors want to know what the source gives. */
const REWORDED: [RegExp, string][] = [
  [/ \(no amounts or sample count seen\)/, ', which gives no amounts or sample count'],
  [
    / \(products tested in Leafly-certified labs; no amounts or sample count seen\)/,
    ', which sums up products tested in Leafly-certified labs without amounts or a sample count',
  ],
  [/^The number of certificates was not seen\.$/, 'We do not know how many.'],
  [/^No amounts for this name were seen\.$/, 'We have no amounts for this name.'],
  [/were not visible in what we could read/, 'are missing here'],
  [/^We could not see the humulene value, so/, 'The humulene value is missing here, so'],
  [/^We could not see the number/, 'We do not know the number'],
]
const reworded = (sentence: string) => REWORDED.reduce((text, [from, to]) => text.replace(from, to), sentence)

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
    .map(reworded)
    .filter((sentence) => {
      if (SAID_ONCE.test(sentence)) return false
      const subjects = SUBJECTS.filter((subject) => subject.test(sentence))
      const repeats = subjects.length > 0 && subjects.every((subject) => covered.has(subject))
      subjects.forEach((subject) => covered.add(subject))
      return !repeats
    })
}
