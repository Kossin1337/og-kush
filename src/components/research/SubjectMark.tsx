import type { Subject } from '@/lib/paperFilters'
import styles from './marks.module.scss'

const SHAPES: Record<Subject, React.ReactNode> = {
  people: (
    <>
      <circle cx="12" cy="7" r="4.6" />
      <path d="M3 22c0-5.8 3.8-9 9-9s9 3.2 9 9z" />
    </>
  ),
  reviews: (
    <>
      <path d="M8 2h13v15h-2.5V4.500H8z" />
      <path d="M3 7h13v15H3z" />
    </>
  ),
  animals: (
    <>
      <path d="M1.800 20.500C.2 14.500 3.500 12.800 5 14.200" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" />
      <path d="M4 20.500C4 14 7.800 10 13 10c4.800 0 7.700 3.400 10 8.400.5 1.200-.2 2.100-1.500 2.100z" />
      <circle cx="13.500" cy="8" r="4" />
    </>
  ),
  cells: (
    <>
      <circle cx="12" cy="12" r="9.300" fill="none" stroke="currentColor" strokeWidth="2.400" />
      <circle cx="14" cy="10.500" r="3.600" />
    </>
  ),
  chemistry: (
    <path d="M12 2.500l8.300 4.750v9.500L12 21.500l-8.300-4.750v-9.500z" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinejoin="round" />
  ),
}

/** Small drawing of who or what was studied. Decorative: always sits next to the word. */
export default function SubjectMark({ subject, size = 20 }: { subject: Subject; size?: number }) {
  return (
    <svg className={styles.subject} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {SHAPES[subject]}
    </svg>
  )
}
