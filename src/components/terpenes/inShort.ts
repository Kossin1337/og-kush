import { papers, terpenes } from '@/lib/data'
import { toLibraryEntry } from '@/lib/paperFilters'
import { findingsFor, humanReach, type Outcome } from './findings'

export interface InShort {
  /** One plain sentence. Names the animal where nobody studied people. */
  text: string
  /** Its verdicts, for OutcomeTag, and a safety finding where there is one. Empty where no study in people exists. */
  verdicts: Outcome[]
  /** `none`: no study in people. `mixture`: people only got it in a mix. `alone`: at least one study of the terpene itself. */
  human: ReturnType<typeof humanReach>
}

/**
 * What we say about a terpene in one line, the same on /terpenes and on every strain page. It is about the terpene, never
 * about a strain that holds it. For server components: client ones get the result as a prop.
 */
export function inShort(terpeneId: string): InShort | null {
  const terpene = terpenes.find(({ id }) => id === terpeneId)
  if (!terpene) return null
  const findings = findingsFor(terpene, papers)
  const human = humanReach(findings)
  const told = papers.filter(({ id }) => terpene.short?.paperIds.includes(id)).map(toLibraryEntry)
  // Animals and cells get no verdict here, where it could be read as one about people.
  const verdicts: Outcome[] = human === 'none' ? [] : [...new Set(told.map(({ result }) => result))]
  if (findings.some(({ outcome }) => outcome === 'safety') && !verdicts.includes('safety')) verdicts.push('safety')
  return { text: terpene.short?.text ?? 'Our library holds no study of it.', verdicts, human }
}
