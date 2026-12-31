import { EVIDENCE_ORDER } from '@/lib/data'
import { type LibraryPaper, parseFinding, type Subject, subjectOf, SUBJECTS } from '@/lib/paperFilters'
import type { EvidenceLevel, Terpene } from '@/lib/types'

/** `safety` = harm or a sign of it, `null` = looked for an effect and found none, `mixed` = results conflict. */
export type Outcome = 'safety' | 'null' | 'mixed' | 'effect'

export interface Finding {
  text: string
  level: EvidenceLevel
  subject: Subject
  outcome: Outcome
  papers: LibraryPaper[]
}

const SAFETY = /^safety signal(?:, ([\w ]+))?:\s*/i
/** Drops the marker but keeps a qualifier: "Safety signal, disputed: ..." becomes "disputed: ...". */
const withoutMarker = (claim: string) => claim.replace(SAFETY, (_, qualifier?: string) => (qualifier ? `${qualifier}: ` : ''))
const NOTHING =
  /\b(did not|does not|no (\w+ )?(effects?|change|difference|improvement)|(was|were) not(?! (measured|tested|studied|compared|reported)))\b/i
const CONFLICT = /\b(disagree|conflict|conflicting|inconsistent|mixed results|borderline|later labs?|no significant change)\b/i
/** Past tense means it happened: "reduced", but not "did not reduce". */
const HAPPENED =
  /\b(reduced|lowered|decreased|improved|increased|raised|eased|relieved|worsened|impaired|lengthened|shortened|helped|responded|activated|produced|inhibited|killed|protected|prevented|blocked|lessened|weakened|strengthened|enhanced|made)\b/i
/** Sentences about the reach of the evidence, not about what was found. */
const SCOPE = /^(this|these|those|it|our|we)\b.*\b(not|no)\b|\b(human stud(y|ies)|cannabis|confirmation)\b.*$/i

const sentences = (text: string) => text.split(/(?<=[.!?])\s+(?=[A-Z])/)

/**
 * Reads the outcome from the wording of a claim; the data has no field for it. Built to stay silent when unsure:
 * a missing label costs little next to the full claim, a wrong "no effect" would mislead.
 */
export function outcomeOf(claim: string, papers: LibraryPaper[]): Outcome {
  const allSafety = papers.length > 0 && papers.every((paper) => parseFinding(paper.finding).tags.includes('safety'))
  if (SAFETY.test(claim) || allSafety) return 'safety'
  const [first = '', ...rest] = sentences(claim)
  const text = [first, ...rest.filter((sentence) => !SCOPE.test(sentence))].join(' ')
  if (CONFLICT.test(text)) return 'mixed'
  if (!NOTHING.test(text)) return 'effect'
  return HAPPENED.test(text) ? 'mixed' : 'null'
}

const levelSubject = (level: EvidenceLevel) => subjectOf({ id: '', evidenceLevel: level })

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
  const claims = terpene.evidence.map(({ claim, evidenceLevel, paperIds }): Finding => {
    const cited = paperIds.flatMap((id) => papers.find((paper) => paper.id === id) ?? [])
    return {
      text: capital(withoutMarker(claim)),
      level: evidenceLevel,
      subject: claimSubject(evidenceLevel, cited),
      outcome: outcomeOf(claim, cited),
      papers: cited,
    }
  })
  const used = new Set(terpene.evidence.flatMap(({ paperIds }) => paperIds))
  const rest = papers
    .filter((paper) => paper.terpenes.includes(terpene.id) && !used.has(paper.id))
    .map((paper): Finding => {
      const { text, tags } = parseFinding(paper.finding)
      return {
        text,
        level: paper.evidenceLevel,
        subject: subjectOf(paper),
        // Papers carry their own markers, set by whoever recorded them.
        outcome: tags.includes('safety') ? 'safety' : tags.includes('null') ? 'null' : 'effect',
        papers: [paper],
      }
    })
  const rank = ({ subject, level }: Finding) => SUBJECTS.indexOf(subject) * 10 + EVIDENCE_ORDER.indexOf(level)
  return [...claims, ...rest].sort((a, b) => rank(a) - rank(b))
}

export const studiedInPeople = (findings: Finding[]): boolean => findings.some(({ subject }) => subject === 'people')

/** The one to show in a list: what people experienced, not only a safety note, when there is a choice. */
export const leadFinding = (findings: Finding[]): Finding | undefined =>
  findings.find(({ subject, outcome }) => subject === 'people' && outcome !== 'safety') ??
  findings.find(({ subject }) => subject === 'people') ??
  findings[0]
