import { EVIDENCE_ORDER } from '@/lib/data'
import { type LibraryPaper, type Subject, subjectOf, SUBJECTS, toLibraryEntry } from '@/lib/paperFilters'
import type { ClaimOutcome, EvidenceLevel, Terpene } from '@/lib/types'

/**
 * `safety` = harm or a sign of it, `null` = looked for an effect and found none, `mixed` = results conflict,
 * `measured` = described without testing an effect, `untested` = no study to report.
 */
export type Outcome = ClaimOutcome | 'measured' | 'untested'

export interface Finding {
  text: string
  level: EvidenceLevel
  subject: Subject
  outcome: Outcome
  mixture: boolean
  papers: LibraryPaper[]
}

const SAFETY = /^safety signal(?:, ([\w ]+))?:\s*/i
/** Drops the marker but keeps a qualifier: "Safety signal, disputed: ..." becomes "disputed: ...". */
const withoutMarker = (claim: string) => claim.replace(SAFETY, (_, qualifier?: string) => (qualifier ? `${qualifier}: ` : ''))
const levelSubject = (level: EvidenceLevel) => subjectOf({ evidenceLevel: level })

/** Reviews count as "in people" only when every review cited collected human studies. */
function claimSubject(level: EvidenceLevel, papers: LibraryPaper[]): Subject {
  const subject = levelSubject(level)
  return subject === 'reviews' && papers.length > 0 && papers.every((p) => subjectOf(p) === 'people') ? 'people' : subject
}

/** Sentence case after a removed prefix. */
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/**
 * Every finding we hold on a terpene: the written claims, plus papers that name the terpene but are not cited
 * by a claim yet, so nothing in the library stays hidden. Closest to people first.
 */
export function findingsFor(terpene: Terpene, papers: LibraryPaper[]): Finding[] {
  const claims = terpene.evidence.map(({ claim, evidenceLevel, paperIds, outcome, mixture }): Finding => {
    const cited = paperIds.flatMap((id) => papers.find((paper) => paper.id === id) ?? [])
    return {
      text: capital(withoutMarker(claim)),
      level: evidenceLevel,
      subject: claimSubject(evidenceLevel, cited),
      outcome: outcome ?? 'untested',
      mixture: mixture ?? false,
      papers: cited,
    }
  })
  const used = new Set(terpene.evidence.flatMap(({ paperIds }) => paperIds))
  const rest = papers
    .filter((paper) => paper.terpenes.includes(terpene.id) && !used.has(paper.id))
    .map((paper): Finding => {
      const { finding, result, subject } = toLibraryEntry(paper)
      return {
        text: finding,
        level: paper.evidenceLevel,
        subject,
        outcome: result,
        mixture: false,
        papers: [paper],
      }
    })
  const rank = ({ subject, level }: Finding) => SUBJECTS.indexOf(subject) * 10 + EVIDENCE_ORDER.indexOf(level)
  return [...claims, ...rest].sort((a, b) => rank(a) - rank(b))
}

/**
 * How far research on a terpene has reached people. `alone`: at least one study gave or showed people the terpene
 * itself. `mixture`: people only ever got it inside a mix, such as an essential oil, so the result is not about the
 * terpene alone. Every count on the site uses this one rule.
 */
export type HumanReach = 'alone' | 'mixture' | 'none'

export function humanReach(findings: Pick<Finding, 'subject' | 'mixture'>[]): HumanReach {
  const inPeople = findings.filter(({ subject }) => subject === 'people')
  return inPeople.length === 0 ? 'none' : inPeople.some(({ mixture }) => !mixture) ? 'alone' : 'mixture'
}

/** The one to show in a list: what people experienced, not only a safety note, when there is a choice. */
export const leadFinding = (findings: Finding[]): Finding | undefined =>
  findings.find(({ subject, outcome }) => subject === 'people' && outcome !== 'safety') ??
  findings.find(({ subject }) => subject === 'people') ??
  findings[0]
