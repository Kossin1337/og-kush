'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import { useState } from 'react'
import SubjectMark from '@/components/research/SubjectMark'
import { type Subject, SUBJECT_LABEL } from '@/lib/paperFilters'
import { type EntourageTest, type Verdict, VERDICT_LABEL } from '../figureData'
import styles from './EntourageLedger.module.scss'

export type LedgerTest = EntourageTest & { subject: Subject; cite: string }

const VIEWS: { label: string; subjects: Subject[] }[] = [
  { label: 'All tests', subjects: ['people', 'animals', 'cells'] },
  { label: 'People and animals', subjects: ['people', 'animals'] },
  { label: 'People only', subjects: ['people'] },
]
const VERDICTS = Object.keys(VERDICT_LABEL) as Verdict[]

export default function EntourageLedger({ tests }: { tests: LedgerTest[] }) {
  const [view, setView] = useState(0)
  const reduceMotion = useReducedMotion()
  const subjects = VIEWS[view]?.subjects ?? []
  const count = (verdict: Verdict) =>
    tests.filter((test) => test.verdict === verdict && subjects.includes(test.subject)).length

  return (
    <div className={styles.ledger}>
      <p className={styles.intro}>
        These studies tested terpenes with cannabinoids, or are often quoted as if they did. See what is left when you
        only count work closer to people.
      </p>
      <fieldset className={styles.views}>
        <legend>Count</legend>
        {VIEWS.map(({ label }, index) => (
          <label key={label}>
            <input type="radio" name="ledger-view" checked={view === index} onChange={() => setView(index)} />
            {label}
          </label>
        ))}
      </fieldset>
      <p className={styles.tally} aria-live="polite">
        {VERDICTS.map((verdict) => (
          <span key={verdict}>
            <strong>{count(verdict)}</strong> {VERDICT_LABEL[verdict].toLowerCase()}
          </span>
        ))}
      </p>
      <AnimatePresence initial={false}>
        {VIEWS[0]?.subjects
          .filter((subject) => subjects.includes(subject))
          .map((subject) => (
            <motion.section
              key={subject}
              className={styles.row}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.35 }}
            >
              <h3>
                <SubjectMark subject={subject} size={26} />
                {SUBJECT_LABEL[subject]}
              </h3>
              <div className={styles.cells}>
                {VERDICTS.map((verdict) => {
                  const cell = tests.filter((test) => test.verdict === verdict && test.subject === subject)
                  return (
                    <div key={verdict} data-verdict={verdict}>
                      <h4>{VERDICT_LABEL[verdict]}</h4>
                      {cell.length === 0 ? (
                        <p>No study here</p>
                      ) : (
                        <ul>
                          {cell.map(({ paperId, what, cite }) => (
                            <li key={paperId}>
                              {what}. <Link href={`/research/${paperId}`}>{cite}</Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )
                })}
              </div>
            </motion.section>
          ))}
      </AnimatePresence>
      <p className={styles.note}>
        Counting studies is not the same as weighing them. The point is how few of them involved people.
      </p>
    </div>
  )
}
