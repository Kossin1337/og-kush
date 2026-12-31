import Link from 'next/link'
import ResultMark from '@/components/research/ResultMark'
import SubjectMark from '@/components/research/SubjectMark'
import { VERIFICATION_LABEL } from '@/components/SourceList'
import { EVIDENCE_LABEL } from '@/lib/data'
import { SUBJECT_NOTE, type Subject, SUBJECTS } from '@/lib/paperFilters'
import type { Finding } from './findings'
import styles from './FindingList.module.scss'
import OutcomeTag, { MixedMark } from './OutcomeTag'

const HEADING: Record<Subject, string> = {
  people: 'In people',
  reviews: 'In reviews',
  animals: 'In animals',
  cells: 'In cells',
  chemistry: 'In the plant and its vapour',
}

const Mark = ({ finding, size }: { finding: Finding; size: number }) =>
  finding.outcome === 'mixed' ? (
    <MixedMark size={size} />
  ) : (
    <ResultMark tags={finding.outcome === 'null' || finding.outcome === 'safety' ? [finding.outcome] : []} size={size} />
  )

/** One finding on the colour of its result, so harm and "no effect" take exactly the room good news does. */
function FindingCard({ finding }: { finding: Finding }) {
  return (
    <li className={styles.card} data-outcome={finding.outcome}>
      <p className={styles.kind}>
        <strong>{EVIDENCE_LABEL[finding.level]}</strong>
        <OutcomeTag outcome={finding.outcome} />
      </p>
      <p className={styles.claim}>{finding.text}</p>
      {finding.papers.length > 0 && (
        <ul className={styles.papers} aria-label="Papers">
          {finding.papers.map((paper) => (
            <li key={paper.id}>
              <Link href={`/research/${paper.id}`}>{paper.title}</Link>{' '}
              {/* The page says once that papers were checked against their abstracts. Only exceptions are marked. */}
              <span>
                ({[paper.year, paper.verification !== 'abstract' && VERIFICATION_LABEL[paper.verification]].filter(Boolean).join(', ')})
              </span>
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}

/** Every finding as one mark, in rows by who was studied: the whole section at a glance. */
export function FindingMarks({ findings }: { findings: Finding[] }) {
  return (
    <ul className={styles.marks}>
      {SUBJECTS.map((subject) => {
        const items = findings.filter((finding) => finding.subject === subject)
        if (items.length === 0 && subject !== 'people') return null
        return (
          <li key={subject}>
            <SubjectMark subject={subject} size={28} />
            <b>{items.length}</b>
            <span>{HEADING[subject].toLowerCase()}</span>
            <i aria-hidden="true">
              {items.map((finding) => (
                <Mark key={finding.text} finding={finding} size={26} />
              ))}
            </i>
          </li>
        )
      })}
    </ul>
  )
}

/** Findings grouped by who was studied. The type shrinks with the distance from people. "In people" always appears. */
export default function FindingList({ findings }: { findings: Finding[] }) {
  return SUBJECTS.map((subject) => {
    const items = findings.filter((finding) => finding.subject === subject)
    if (items.length === 0 && subject !== 'people') return null
    return (
      <section key={subject} className={styles.group} data-subject={subject}>
        <header>
          <h3>
            <SubjectMark subject={subject} size={44} />
            {HEADING[subject]}
          </h3>
          {items.length > 0 && <p>{SUBJECT_NOTE[subject]}</p>}
        </header>
        {items.length > 0 ? (
          <ul className={styles.list}>
            {items.map((finding) => (
              <FindingCard key={finding.text} finding={finding} />
            ))}
          </ul>
        ) : (
          <p className={styles.none}>
            We hold no study of this terpene in people. What follows cannot tell you what it does for a person.
          </p>
        )}
      </section>
    )
  })
}
