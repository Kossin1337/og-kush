import { type Subject, SUBJECT_LABEL, SUBJECTS } from '@/lib/paperFilters'
import SubjectMark from './SubjectMark'
import styles from './StudyScale.module.scss'

/** Where a paper sits, from chemistry to people. */
export default function StudyScale({ subject }: { subject: Subject }) {
  return (
    <ol className={styles.scale} aria-label="Who or what was studied">
      {[...SUBJECTS].reverse().map((item) => (
        <li key={item} aria-current={item === subject || undefined}>
          <SubjectMark subject={item} size={26} />
          {SUBJECT_LABEL[item]}
        </li>
      ))}
    </ol>
  )
}
