'use client'

import Link from 'next/link'
import { type CSSProperties, type MouseEvent, useState } from 'react'
import { type LibraryEntry, type Subject, SUBJECT_LABEL, SUBJECTS } from '@/lib/paperFilters'
import { bloomRadius, seedAt } from './bloom'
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

type Kind = 'null' | 'safety' | 'other'
const KINDS: Kind[] = ['safety', 'null', 'other']
const kindOf = ({ tags }: LibraryEntry): Kind =>
  tags.includes('safety') ? 'safety' : tags.includes('null') ? 'null' : 'other'

const SHAPE: Record<Kind, React.ReactNode> = {
  // Heavier strokes than ResultMark, because these are seen from further away.
  safety: <path d="M0-.44.45.36H-.45z" strokeLinejoin="round" strokeWidth="0.08" stroke="currentColor" />,
  null: <circle r="0.33" fill="none" stroke="currentColor" strokeWidth="0.17" />,
  other: <circle r="0.415" />,
}

/** Which place each paper takes: papers that match fill the middle, the rest drift to the rim as specks. */
function places(row: LibraryEntry[], matching: ReadonlySet<string>): Map<string, number> {
  const order = [...row].sort((a, b) => Number(matching.has(b.id)) - Number(matching.has(a.id)))
  return new Map(order.map(({ id }, index) => [id, index]))
}

/**
 * Every paper as one mark, packed into one bloom per kind of study. A bloom's area is the number of papers.
 * Pressing a bloom filters the library. With a mouse, each mark also names its paper and opens it.
 */
export default function EvidenceField({ entries, matching, active, hrefFor, onPick }: Props) {
  const [pointed, setPointed] = useState<LibraryEntry | null>(null)
  const pick = (subject: Subject) => (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onPick(subject)
  }
  return (
    <div className={styles.field}>
      <ul onPointerLeave={() => setPointed(null)}>
        {SUBJECTS.map((subject) => {
          // Safety and "no effect" sit in the middle, where nobody can miss them.
          const row = KINDS.flatMap((kind) => entries.filter((entry) => entry.subject === subject && kindOf(entry) === kind))
          if (row.length === 0) return null
          const at = places(row, matching)
          const radius = bloomRadius(row.length)
          const hits = row.filter(({ id }) => matching.has(id))
          const nulls = hits.filter(({ tags }) => tags.includes('null')).length
          const safety = hits.filter(({ tags }) => tags.includes('safety')).length
          return (
            <li key={subject} data-subject={subject} style={{ '--r': radius } as CSSProperties}>
              <svg viewBox={`${-radius} ${-radius} ${radius * 2} ${radius * 2}`} fill="currentColor" aria-hidden="true">
                {row.map((entry) => {
                  const index = at.get(entry.id)!
                  const [x, y] = seedAt(index)
                  const on = matching.has(entry.id)
                  return (
                    <Link
                      key={entry.id}
                      href={`/research/${entry.id}`}
                      tabIndex={-1}
                      prefetch={false}
                      onPointerEnter={() => setPointed(entry)}
                      data-off={!on || undefined}
                      data-pointed={pointed?.id === entry.id || undefined}
                      style={{
                        transform: `translate(${x}px, ${y}px) scale(${on ? 1 : 0.3})`,
                        transitionDelay: `${Math.min(index * 6, 260)}ms`,
                      }}
                    >
                      {SHAPE[kindOf(entry)]}
                    </Link>
                  )
                })}
              </svg>
              <a href={hrefFor(subject)} onClick={pick(subject)} aria-current={active === subject || undefined}>
                <b>{hits.length}</b>
                <span>
                  <SubjectMark subject={subject} size={20} />
                  {SUBJECT_LABEL[subject]}
                </span>
                <span className={styles.spoken}>
                  {`: ${hits.length} of ${row.length} papers, ${nulls} found no effect, ${safety} about safety. ${active === subject ? 'Show all papers' : 'Show only these'}`}
                </span>
              </a>
            </li>
          )
        })}
      </ul>
      <p className={styles.caption} aria-hidden="true" data-on={pointed ? true : undefined}>
        {pointed ? `${pointed.title}${pointed.year ? `, ${pointed.year}` : ''}` : ''}
      </p>
      <p className={styles.key}>
        <span>One mark is one paper:</span>
        <span>
          <ResultMark tags={['safety']} size={16} /> about safety
        </span>
        <span>
          <ResultMark tags={['null']} size={16} /> found no effect
        </span>
        <span>
          <ResultMark tags={[]} size={16} /> any other finding
        </span>
      </p>
    </div>
  )
}
