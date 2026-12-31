'use client'

import type { MouseEvent } from 'react'
import { type LibraryEntry, type Subject, SUBJECT_LABEL, SUBJECTS } from '@/lib/paperFilters'
import ResultMark from './ResultMark'
import SubjectMark from './SubjectMark'
import styles from './EvidenceField.module.scss'

interface Props {
  entries: LibraryEntry[]
  matching: ReadonlySet<string>
  active: Subject | ''
  hrefFor: (subject: Subject) => string
  onPick: (subject: Subject) => void
}

type Mark = 'other' | 'null' | 'safety'
const MARK_ORDER: Mark[] = ['other', 'null', 'safety']
const markOf = ({ tags }: LibraryEntry): Mark =>
  tags.includes('safety') ? 'safety' : tags.includes('null') ? 'null' : 'other'

/** Every paper as one mark, in rows by who was studied. Each row is also a filter. */
export default function EvidenceField({ entries, matching, active, hrefFor, onPick }: Props) {
  const pick = (subject: Subject) => (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onPick(subject)
  }
  return (
    <div className={styles.field}>
      <ul>
        {SUBJECTS.map((subject) => {
          const row = MARK_ORDER.flatMap((mark) =>
            entries.filter((entry) => entry.subject === subject && markOf(entry) === mark),
          )
          if (row.length === 0) return null
          const nulls = row.filter(({ tags }) => tags.includes('null')).length
          const safety = row.filter(({ tags }) => tags.includes('safety')).length
          return (
            <li key={subject}>
              <a
                href={hrefFor(subject)}
                onClick={pick(subject)}
                aria-current={active === subject || undefined}
              >
                <span className={styles.name}>
                  <SubjectMark subject={subject} size={24} />
                  {SUBJECT_LABEL[subject]}
                </span>
                <span className={styles.count}>{row.length}</span>
                <span className={styles.spoken}>
                  {` papers, ${nulls} found no effect, ${safety} about safety. ${active === subject ? 'Show all papers' : 'Show only these'}`}
                </span>
                <span className={styles.marks}>
                  {row.map(({ id, tags }) => (
                    <span key={id} data-off={!matching.has(id) || undefined}>
                      <ResultMark tags={tags} size={20} />
                    </span>
                  ))}
                </span>
              </a>
            </li>
          )
        })}
      </ul>
      <p className={styles.key}>
        <span>Each mark is one paper:</span>
        <span>
          <ResultMark tags={['null']} size={14} /> found no effect
        </span>
        <span>
          <ResultMark tags={['safety']} size={14} /> about safety
        </span>
        <span>
          <ResultMark tags={[]} size={14} /> any other finding
        </span>
      </p>
    </div>
  )
}
