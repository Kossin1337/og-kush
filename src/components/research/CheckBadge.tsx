import Link from 'next/link'
import type { Paper } from '@/lib/types'
import styles from './CheckBadge.module.scss'

/** How far we got with these papers, in a few words. Counted from the data, so it changes as we read on. */
export function checkedText(papers: Pick<Paper, 'verification'>[]): string {
  const opened = papers.filter(({ verification }) => verification === 'full-text').length
  if (papers.length === 0) return 'How we check'
  if (opened === papers.length) return papers.length === 1 ? 'Full text opened' : `All ${opened} opened in full text`
  if (opened === 0) {
    return papers.some(({ verification }) => verification === 'search-snippet')
      ? 'Not opened in full text yet'
      : 'Checked against abstracts only'
  }
  return `${opened} of ${papers.length} opened in full text`
}

/** The one place on a page that says how its sources were checked. */
export default function CheckBadge({ papers }: { papers: Pick<Paper, 'verification'>[] }) {
  const opened = papers.filter(({ verification }) => verification === 'full-text').length
  return (
    <Link href="/methodology" className={styles.badge}>
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="2.5" opacity="0.3" />
        <circle
          cx="10"
          cy="10"
          r="8"
          pathLength="1"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeDasharray={`${papers.length ? opened / papers.length : 0} 1`}
          transform="rotate(-90 10 10)"
        />
      </svg>
      {checkedText(papers)}
    </Link>
  )
}
