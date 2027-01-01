'use client'

import Link from 'next/link'
import { type CSSProperties, useRef } from 'react'
import SubjectMark from '@/components/research/SubjectMark'
import { useCrossing } from '@/components/research/useCrossing'
import { type Subject, SUBJECT_LABEL } from '@/lib/paperFilters'
import { type EntourageTest, type Verdict, VERDICT_LABEL } from '../figureData'
import styles from './EntourageLedger.module.scss'

export type LedgerTest = EntourageTest & {
  subject: Subject
  cite: string
  /** The verdict on the whole paper, when it differs because the paper also asked something else. */
  whole?: string
}

const VERDICTS: Verdict[] = ['found', 'none', 'open']
/** From the ground up: what was done in people carries the rest. */
const FLOORS: Subject[] = ['people', 'animals', 'cells']

const WORDS = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
const word = (count: number) => WORDS[count] ?? String(count)
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/**
 * All tests of the idea as balls in three tubes. The reader passes them one by one, and each lights up in its tube.
 * At the end the tests in cells leave, then those in animals, and what is left is what we know about people.
 */
export default function EntourageLedger({ tests }: { tests: LedgerTest[] }) {
  const root = useRef<HTMLDivElement>(null)
  const at = useCrossing(root, '[data-step]')
  const floors: Subject[] = at === 'only-people' ? ['people'] : at === 'no-cells' ? ['people', 'animals'] : FLOORS
  const lit = tests.find(({ paperId }) => paperId === at)
  const tube = (verdict: Verdict) =>
    FLOORS.flatMap((subject) => tests.filter((test) => test.verdict === verdict && test.subject === subject))
  const left = (verdict: Verdict, subjects: Subject[] = floors) => tube(verdict).filter(({ subject }) => subjects.includes(subject)).length
  const count = (subject: Subject) => tests.filter((test) => test.subject === subject).length

  return (
    <div ref={root} className={styles.run}>
      <div className={styles.picture} aria-hidden="true" data-lit={lit ? true : undefined}>
        {VERDICTS.map((verdict) => (
          <div key={verdict} className={styles.tube} data-verdict={verdict}>
            <ul>
              {tube(verdict).map((test, index) => (
                <li
                  key={test.paperId}
                  data-now={test.paperId === at || undefined}
                  data-gone={!floors.includes(test.subject) || undefined}
                  style={{ '--i': index } as CSSProperties}
                >
                  <SubjectMark subject={test.subject} size={40} />
                </li>
              ))}
            </ul>
            <p>
              <b>{left(verdict)}</b> {VERDICT_LABEL[verdict].toLowerCase()}
            </p>
          </div>
        ))}
      </div>

      <div className={styles.steps}>
        <p data-step id="all-tests" className={styles.lead}>
          {tests.length} studies tested terpenes with cannabinoids, or are often quoted as if they did. Did the terpenes
          change what the cannabinoid does?
        </p>
        {VERDICTS.map((verdict) => (
          <section key={verdict} data-verdict={verdict}>
            <h3>{VERDICT_LABEL[verdict]}</h3>
            <ul>
              {tube(verdict).map(({ paperId, text, subject, cite, whole }) => (
                <li key={paperId} id={paperId} data-step>
                  <p>
                    {text}
                    {whole && ` The same paper also tested other things. In the library we file it under “${whole}”.`}
                  </p>
                  <Link href={`/research/${paperId}`}>
                    <SubjectMark subject={subject} size={18} />
                    {cite}, {SUBJECT_LABEL[subject].toLowerCase()}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <p data-step id="no-cells" className={styles.lead}>
          Now leave out the {word(count('cells'))} tests in cells.
        </p>
        <div data-step id="only-people" className={styles.lead}>
          <p>And the {word(count('animals'))} in animals.</p>
          <p>
            In people, {word(left('found', ['people']))} found an interaction, {word(left('none', ['people']))} found no interaction and{' '}
            {word(left('open', ['people']))} {left('open', ['people']) === 1 ? 'was' : 'were'} mixed or unclear. {capital(word(count('people')))} studies are all there is.
          </p>
          <p className={styles.note}>
            Counting is not weighing, and our library may have missed one. The point is how few involved people.
          </p>
        </div>
      </div>
    </div>
  )
}
