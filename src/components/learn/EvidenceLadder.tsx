import Link from 'next/link'
import type { CSSProperties } from 'react'
import { STUDY_TYPES } from '@/components/research/studyTypes'
import { EVIDENCE_LABEL, EVIDENCE_ORDER, papers } from '@/lib/data'
import styles from './EvidenceLadder.module.scss'

/** Study types from most to least useful for people, with what each can and cannot show. */
export default function EvidenceLadder() {
  return (
    <ol className={styles.ladder} style={{ '--bands': EVIDENCE_ORDER.length } as CSSProperties}>
      {EVIDENCE_ORDER.map((level, index) => {
        const count = papers.filter((paper) => paper.evidenceLevel === level).length
        return (
          <li key={level} style={{ '--i': index } as CSSProperties}>
            <div>
              <h3>{EVIDENCE_LABEL[level]}</h3>
              {count > 0 && (
                <Link href={`/research?type=${level}`}>
                  {count} {count === 1 ? 'paper' : 'papers'}
                </Link>
              )}
            </div>
            <p>
              <strong>Can</strong> {lowerFirst(STUDY_TYPES[level].can)}
            </p>
            <p>
              <strong>Cannot</strong> {lowerFirst(STUDY_TYPES[level].cannot)}
            </p>
          </li>
        )
      })}
    </ol>
  )
}

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1)
