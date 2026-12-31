import type { Metadata } from 'next'
import Link from 'next/link'
import { getPaper } from '@/components/learn/Cite'
import { citedIds, guides } from '@/components/learn/guides'
import SubjectMark from '@/components/research/SubjectMark'
import { type Subject, SUBJECT_LABEL, SUBJECTS, subjectOf } from '@/lib/paperFilters'
import styles from './page.module.scss'

export const metadata: Metadata = {
  title: 'Guides',
  description:
    'Short guides to cannabis terpenes: the entourage effect, indica versus sativa, reading a profile, judging a study and safety signals. Every finding links to its paper.',
}

export default function LearnPage() {
  return (
    <>
      <header className={styles.intro}>
        <h1>Guides</h1>
        <p>Short answers to the questions people ask most. Every finding links to the paper it came from.</p>
        <ul className={styles.key} aria-label="Key to the drawings">
          {SUBJECTS.map((subject) => (
            <li key={subject}>
              <SubjectMark subject={subject} size={20} />
              {SUBJECT_LABEL[subject]}
            </li>
          ))}
        </ul>
      </header>
      <ul className={styles.guides}>
        {guides.map((guide) => {
          const subjects = citedIds(guide).map((id) => subjectOf(getPaper(id)))
          const count = (subject: Subject) => subjects.filter((item) => item === subject).length
          const present = SUBJECTS.filter((subject) => count(subject) > 0)
          return (
            <li key={guide.slug}>
              <h2>
                <Link href={`/learn/${guide.slug}`}>{guide.title}</Link>
              </h2>
              <div>
                <p className={styles.question}>{guide.question}</p>
                <p className={styles.built}>Built on {subjects.length} papers</p>
                <div
                  className={styles.marks}
                  role="img"
                  aria-label={present.map((subject) => `${SUBJECT_LABEL[subject]}: ${count(subject)}`).join(', ')}
                >
                  {present.map((subject) => (
                    <span key={subject}>
                      {Array.from({ length: count(subject) }, (_, index) => (
                        <SubjectMark key={index} subject={subject} size={20} />
                      ))}
                    </span>
                  ))}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
