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
  // A mouse, looking right.
  animals: (
    <>
      <path d="M4.600 19.400C.4 19.400.7 14.200 2.900 12.700" fill="none" stroke="currentColor" strokeWidth="1.500" strokeLinecap="round" />
      <path
        fillRule="evenodd"
        d="M4 20.300C2.300 13.400 6.700 9 12 9.300c3.100.2 5.700 1.700 7.700 4.100l3.100 3.700c1.100 1.300.3 3.200-1.400 3.200zM18.400 13.800a.95.95 0 1 0 0 1.900.95.95 0 0 0 0-1.900z"
      />
      <circle cx="14.300" cy="8.100" r="3.300" />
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
