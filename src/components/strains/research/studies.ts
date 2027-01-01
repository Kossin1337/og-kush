import { shortCite } from '@/components/research/paperInfo'
import { type Finding, findingsFor, humanReach, type HumanReach, outcomeLabel, type Outcome } from '@/components/terpenes/findings'
import { EVIDENCE_LABEL, papers, terpenes } from '@/lib/data'
import type { Subject } from '@/lib/paperFilters'
import { isFaint } from '@/lib/paperResult'
import { terpeneLabel } from '@/lib/strainTerpenes'
import { TOOK_PART } from '@/lib/topicPages'
import type { Paper } from '@/lib/types'

/**
 * What was tested with the main terpenes of a strain. Everything here belongs to a terpene and its papers. Nothing in
 * this file knows which strain is shown, so nothing can claim anything about it.
 */

/** People in papers that no topic page uses. Every number stands in the paper's own entry, which a test checks. */
export const MORE_COUNTS: Record<string, number> = {
  'alizadeh-2022-bcp-food-addiction': 52,
  'audrain-2014-oxidized-terpenes-allergy': 4731,
  'hawkins-2020-lavender-endocrine': 11,
  'ikei-2016-pinene-hrv': 13,
  'okey-2023-indica-sativa-effects': 101,
}

export interface StudyPaper {
  id: string
  cite: string
  type: string
  /** Someone behind it stood to gain. The page of the paper says who. */
  ties: boolean
}

export interface Study {
  key: string
  text: string
  outcome: Outcome
  /** "No clear effect", with the one question it is about where the paper asked several. */
  verdict: string
  faint: boolean
  /** One seed each. Null when the paper does not say how many. */
  count: number | null
  of: 'people' | 'studies'
  /** "52 people". */
  size: string
  mixture: boolean
  subject: Subject
  papers: StudyPaper[]
}

export interface Band {
  id: string
  name: string
  /** Pages with everything on it. Two for pinene of an unknown form. */
  links: { id: string; name: string }[]
  reach: HumanReach
  /** How many papers studied people. */
  inPeople: number
  people: Study[]
  /** Only measured something in people, such as how much is taken up. That is no result for or against anything. */
  measured: Study[]
  /** "4 in animals", "3 in cells". */
  elsewhere: string[]
  /** Where nobody tested people: the finding that comes closest, which names its species. */
  closest: { text: string; papers: StudyPaper[] } | null
}

/** A safety finding in animals or in the lab, and the terpenes of this page it is about. */
export interface Warning extends Study {
  terpenes: string[]
}

export const PINENE_FORMS = ['alpha-pinene', 'beta-pinene']

const toPaper = (paper: Paper): StudyPaper => ({ id: paper.id, cite: shortCite(paper), type: EVIDENCE_LABEL[paper.evidenceLevel], ties: Boolean(paper.interests) })
const countOf = ({ id }: Paper) => TOOK_PART[id] ?? (MORE_COUNTS[id] ? { count: MORE_COUNTS[id], of: 'people' as const } : undefined)

/** Trials cited together add up. Otherwise a review may hold the same people as a report beside it, so the larger counts. */
function sizeOf(cited: Paper[]): Pick<Study, 'count' | 'of' | 'size'> {
  const counts = cited.flatMap((paper) => countOf(paper) ?? [])
  const people = counts.filter(({ of }) => of === 'people').map(({ count }) => count)
  if (people.length > 0) {
    const trials = cited.every(({ evidenceLevel }) => evidenceLevel === 'rct') && people.length === cited.length
    const count = trials ? people.reduce((sum, one) => sum + one, 0) : Math.max(...people)
    return { count, of: 'people', size: `${count.toLocaleString('en-US')} people${trials && people.length > 1 ? ` in ${people.length} trials` : ''}` }
  }
  const pooled = counts[0]?.count
  if (pooled) return { count: pooled, of: 'studies', size: `${pooled} pooled studies` }
  return { count: null, of: 'people', size: 'Number of people unknown' }
}

function toStudy(finding: Finding, index: number): Study {
  const { text, outcome, effectSize, linkOnly, about, mixture, subject, papers: cited } = finding
  const label = outcomeLabel({ outcome, effectSize, linkOnly })
  return {
    key: `${index}-${cited.map(({ id }) => id).join()}`,
    text,
    outcome,
    verdict: about ? `${label}: ${about}` : label,
    faint: cited.length === 1 && isFaint(cited[0]!),
    ...(outcome === 'untested' ? { count: 0, of: 'people' as const, size: '' } : sizeOf(cited)),
    mixture,
    subject,
    papers: cited.map(toPaper),
  }
}

const IN: [Subject, string][] = [
  ['animals', 'in animals'],
  ['cells', 'in cells'],
  ['chemistry', 'of its chemistry'],
]

function elsewhereOf(findings: Finding[]): string[] {
  return IN.flatMap(([subject, where]) => {
    const ids = new Set(findings.filter((one) => one.subject === subject).flatMap((one) => one.papers.map(({ id }) => id)))
    return ids.size > 0 ? [`${ids.size} ${where}`] : []
  })
}

export function researchFor(ids: string[]): { bands: Band[]; warnings: Warning[]; papers: Paper[] } {
  const warnings = new Map<string, Warning>()
  const bands = ids.map((id): Band => {
    // A source that only says "pinene" means one of two terpenes, so both are shown.
    const forms = (id === 'pinene' ? PINENE_FORMS : [id]).flatMap((form) => terpenes.find((terpene) => terpene.id === form) ?? [])
    const found = forms.flatMap((terpene) => findingsFor(terpene, papers).map((finding) => ({ terpene, finding })))
    const findings = found.map(({ finding }) => finding)
    for (const { terpene, finding } of found) {
      if (finding.subject === 'people' || finding.outcome !== 'safety') continue
      const key = finding.papers.map((paper) => paper.id).join()
      const known = warnings.get(key)
      if (known) known.terpenes.push(terpene.id)
      else warnings.set(key, { ...toStudy(finding, warnings.size), terpenes: [terpene.id] })
    }
    const shown = findings.filter(({ subject, outcome }) => subject === 'people' || outcome === 'untested').map(toStudy)
    const people = shown.filter(({ outcome }) => outcome !== 'measured')
    const measured = shown.filter(({ outcome }) => outcome === 'measured')
    const reach = humanReach(findings)
    for (const study of people) if (study.outcome === 'untested') study.verdict = reach === 'none' ? 'Not tested in people' : 'Unproven in people'
    const short = forms.find((terpene) => terpene.short)?.short
    return {
      id,
      name: terpeneLabel(terpenes, id),
      links: forms.map((terpene) => ({ id: terpene.id, name: terpene.name })),
      reach,
      inPeople: new Set(findings.filter(({ subject }) => subject === 'people').flatMap((one) => one.papers.map((paper) => paper.id))).size,
      people,
      measured,
      elsewhere: elsewhereOf(findings),
      closest:
        reach === 'none' && short
          ? { text: short.text, papers: short.paperIds.flatMap((paperId) => papers.filter((paper) => paper.id === paperId)).map(toPaper) }
          : null,
    }
  })
  const cited = new Set([
    ...bands.flatMap(({ people, measured, closest }) => [...[...people, ...measured].flatMap((study) => study.papers), ...(closest?.papers ?? [])]),
    ...[...warnings.values()].flatMap((warning) => warning.papers),
  ].map(({ id }) => id))
  return { bands, warnings: [...warnings.values()], papers: papers.filter(({ id }) => cited.has(id)) }
}
