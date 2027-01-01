'use client'

import { type ReactNode, useRef } from 'react'
import ResultMark from '@/components/research/ResultMark'
import SubjectMark from '@/components/research/SubjectMark'
import { useCrossing } from '@/components/research/useCrossing'
import { type Subject, SUBJECTS } from '@/lib/paperFilters'
import type { PaperResult } from '@/lib/paperResult'
import styles from './FindingStage.module.scss'

export interface StageFinding {
  id: string
  subject: Subject
  result: PaperResult
  /** "Mixed result", or empty for an ordinary effect. */
  label: string
}

interface Props {
  findings: StageFinding[]
  /** "In people", "In animals". Groups without findings are left out, except people. */
  headings: Record<Subject, string>
  /** The flat drawing of the molecule. */
  sketch: ReactNode
  /** The findings in full, drawn on the server. Each carries the id used here. */
  children: ReactNode
}

/**
 * The molecule stays beside its findings. In people it is a small thing inside a large body; the further the studies get
 * from people, the closer the view comes, until only the molecule is left. The panel takes the sign of each result:
 * the terpene's colour for an effect, half of it for a mixed result, dark for "no effect", red for harm.
 */
export default function FindingStage({ findings, headings, sketch, children }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const crossed = useCrossing(root, '[data-finding]')
  const first = findings[0]
  // Before the first finding the panel stands at people, even when nobody studied them.
  const now = findings.find(({ id }) => id === crossed)
  const noPeople = first?.subject !== 'people'
  const subject: Subject = crossed === 'in-people' || !now ? (noPeople ? 'people' : (first?.subject ?? 'people')) : now.subject
  const result = now?.result ?? (noPeople ? 'none' : (first?.result ?? 'none'))
  const label = now?.label ?? (noPeople ? 'No study yet' : (first?.label ?? ''))
  const at = SUBJECTS.indexOf(subject)

  return (
    <div ref={root} className={styles.run}>
      <div className={styles.panel} data-result={result} aria-hidden="true">
        <div className={styles.view} data-subject={subject}>
          {SUBJECTS.filter((item) => item !== 'chemistry').map((item) => {
            const place = SUBJECTS.indexOf(item)
            return (
              <span key={item} className={styles.body} data-item={item} data-at={place < at ? 'past' : place > at ? 'next' : 'now'}>
                <SubjectMark subject={item} size={400} />
              </span>
            )
          })}
          <span className={styles.molecule}>{sketch}</span>
        </div>
        <p className={styles.where}>
          <strong>{headings[subject]}</strong>
          {label && (
            <span>
              {result !== 'none' && <ResultMark result={result} size={18} />}
              {label}
            </span>
          )}
        </p>
        <ol className={styles.marks}>
          {findings.map((finding) => (
            <li key={finding.id} data-now={finding.id === (now?.id ?? (noPeople ? '' : first?.id)) || undefined}>
              <ResultMark result={finding.result} size={22} />
            </li>
          ))}
        </ol>
      </div>
      <div className={styles.list}>{children}</div>
    </div>
  )
}
