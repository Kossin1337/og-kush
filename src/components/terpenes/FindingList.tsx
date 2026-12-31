import Link from 'next/link'
import SubjectMark from '@/components/research/SubjectMark'
import { VERIFICATION_LABEL } from '@/components/SourceList'
import { EVIDENCE_LABEL } from '@/lib/data'
import { SUBJECT_NOTE, type Subject, SUBJECTS } from '@/lib/paperFilters'
import type { Finding } from './findings'
import styles from './FindingList.module.scss'
import OutcomeTag from './OutcomeTag'

const HEADING: Record<Subject, string> = {
  people: 'In people',
  reviews: 'In reviews',
  animals: 'In animals',
  cells: 'In cells',
  chemistry: 'In the plant and its vapour',
}

/**
 * The page says once that papers were checked from excerpts, so only papers checked further carry a note.
 * `tagged` is off where the heading above already says what the tag would.
 */
export function FindingItem({ finding, tagged = true }: { finding: Finding; tagged?: boolean }) {
  return (
    <li className={styles.finding}>
      <p className={styles.kind}>
        <strong>{EVIDENCE_LABEL[finding.level]}</strong>
        {tagged && <OutcomeTag outcome={finding.outcome} />}
      </p>
      <p className={styles.claim}>{finding.text}</p>
      <ul className={styles.papers} aria-label="Papers">
        {finding.papers.map((paper) => (
          <li key={paper.id}>
            <Link href={`/research/${paper.id}`}>{paper.title}</Link>{' '}
            <span>
              ({[paper.year, paper.verification !== 'search-snippet' && VERIFICATION_LABEL[paper.verification]].filter(Boolean).join(', ')})
            </span>
          </li>
        ))}
      </ul>
    </li>
  )
}

/** Findings grouped by who or what was studied. "In people" always appears, also when there is nothing to show. */
export default function FindingList({ findings }: { findings: Finding[] }) {
  return SUBJECTS.map((subject) => {
    const items = findings.filter((finding) => finding.subject === subject)
    if (items.length === 0 && subject !== 'people') return null
    return (
      <section key={subject} className={styles.group}>
        <div className={styles.heading}>
          <h3>
            <SubjectMark subject={subject} size={26} />
            {HEADING[subject]}
          </h3>
          {items.length > 0 && <p>{SUBJECT_NOTE[subject]}</p>}
        </div>
        {items.length > 0 ? (
          <ul className={styles.list}>
            {items.map((finding) => (
              <FindingItem key={finding.text} finding={finding} />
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
