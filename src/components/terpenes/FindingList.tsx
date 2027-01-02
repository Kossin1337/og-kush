import Link from 'next/link'
import MoleculeSketch from '@/components/molecule/MoleculeSketch'
import { figureFor } from '@/components/research/crowds'
import { VERIFICATION_LABEL } from '@/components/SourceList'
import { EVIDENCE_LABEL } from '@/lib/data'
import type { Molecule } from '@/lib/molecules'
import { SUBJECT_NOTE, type Subject, SUBJECTS } from '@/lib/paperFilters'
import { type Finding, outcomeLabel } from './findings'
import styles from './FindingList.module.scss'
import FindingStage from './FindingStage'
import OutcomeTag from './OutcomeTag'

const HEADING: Record<Subject, string> = {
  people: 'In people',
  reviews: 'In reviews',
  animals: 'In animals',
  cells: 'In cells',
  chemistry: 'In the lab',
}

function FindingItem({ finding, id }: { finding: Finding; id: string }) {
  const notes = new Set(finding.papers.map(({ interests }) => interests))
  /** Several papers of one maker often carry the same note, which then stands once, under all of them. */
  const shared = finding.papers.length > 1 && notes.size === 1 ? finding.papers[0]!.interests : undefined
  return (
    <li id={id} data-finding className={styles.item}>
      <p className={styles.kind}>
        <OutcomeTag {...finding} />
        <strong>{EVIDENCE_LABEL[finding.level]}</strong>
        {finding.mixture && <span>Given as a mixture</span>}
      </p>
      <p className={styles.claim}>{finding.text}</p>
      {finding.papers.length > 0 && (
        <ul className={styles.papers} aria-label="Papers">
          {finding.papers.map((paper) => (
            <li key={paper.id}>
              <Link href={`/research/${paper.id}`}>{paper.title}</Link>{' '}
              {/* The page says once how its papers were checked. Only the weakest check is marked here. */}
              <span>
                ({[paper.year, paper.verification === 'search-snippet' && VERIFICATION_LABEL[paper.verification]].filter(Boolean).join(', ')})
              </span>
              {!shared && paper.interests && <p>{paper.interests}</p>}
            </li>
          ))}
          {shared && (
            <li>
              <p>About all {finding.papers.length}: {shared}</p>
            </li>
          )}
        </ul>
      )}
    </li>
  )
}

/**
 * Findings grouped by who was studied, closest to people first, with the molecule standing beside them.
 * The type shrinks with the distance from people. "In people" always appears.
 */
export default function FindingList({ terpene, findings, molecule }: { terpene: string; findings: Finding[]; molecule: Molecule | undefined }) {
  const idOf = (finding: Finding) => `finding-${findings.indexOf(finding) + 1}`
  return (
    <FindingStage
      headings={HEADING}
      sketch={molecule && <MoleculeSketch molecule={molecule} />}
      findings={findings.map((finding) => ({
        id: idOf(finding),
        subject: finding.subject,
        result: finding.outcome === 'untested' ? 'measured' : finding.outcome,
        label: outcomeLabel(finding),
        figure: figureFor(finding, terpene),
      }))}
    >
      {SUBJECTS.map((subject) => {
        const items = findings.filter((finding) => finding.subject === subject)
        if (items.length === 0 && subject !== 'people') return null
        return (
          <section key={subject} className={styles.group} data-subject={subject}>
            <h3>{HEADING[subject]}</h3>
            {items.length > 0 ? (
              <>
                <p className={styles.note}>
                  {SUBJECT_NOTE[subject]}
                  {subject === 'people' && items.some((finding) => figureFor(finding, terpene).people) && ' In the picture, each figure is one person who took part.'}
                </p>
                <ul className={styles.list}>
                  {items.map((finding) => (
                    <FindingItem key={finding.text} finding={finding} id={idOf(finding)} />
                  ))}
                </ul>
              </>
            ) : (
              <p id="in-people" data-finding className={styles.none}>
                Our library holds no study of this terpene in people. What follows cannot tell you what it does for a person.
              </p>
            )}
          </section>
        )
      })}
    </FindingStage>
  )
}
