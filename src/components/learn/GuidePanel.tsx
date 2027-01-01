import Link from 'next/link'
import { subjectOf } from '@/lib/paperFilters'
import { getPaper } from './Cite'
import GuidePicture, { toneOf } from './GuidePicture'
import styles from './GuidePanel.module.scss'
import { citedIds } from './guides'
import type { Guide } from './types'

/** A guide as a large entry: its question, what it is built on, and a picture from its own data. */
export default function GuidePanel({ guide, wide = false }: { guide: Guide; wide?: boolean }) {
  const cited = citedIds(guide).map(getPaper)
  const people = cited.filter((paper) => subjectOf(paper) === 'people').length
  return (
    <li data-morph="field" className={styles.panel} data-tone={toneOf(guide.slug)} data-wide={wide || undefined}>
      <div className={styles.words}>
        <h2>
          <Link href={`/learn/${guide.slug}`}>{guide.question}</Link>
        </h2>
        <p>
          <strong>{guide.title}</strong>
          <span>
            Built on {cited.length} papers, {people} of them in people
          </span>
        </p>
      </div>
      <div className={styles.picture}>
        <GuidePicture slug={guide.slug} />
      </div>
    </li>
  )
}
