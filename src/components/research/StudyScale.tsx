import { type Subject, SUBJECT_LABEL, SUBJECTS } from '@/lib/paperFilters'
import { SUBJECT_FIGURE } from './crowds'
import styles from './StudyScale.module.scss'

/** Where a paper sits, from chemistry to people. */
export default function StudyScale({ subject }: { subject: Subject }) {
  return (
    <ol className={styles.scale} aria-label="Who or what was studied">
      {[...SUBJECTS].reverse().map((item) => (
        <li key={item} aria-current={item === subject || undefined}>
          {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
          <img src={`/figures/${SUBJECT_FIGURE[item]}.webp`} alt="" width={900} height={900} loading="lazy" />
          {SUBJECT_LABEL[item]}
        </li>
      ))}
    </ol>
  )
}
