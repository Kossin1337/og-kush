import Link from 'next/link'
import SubjectMark from '@/components/research/SubjectMark'
import { shortCite } from '@/components/research/paperInfo'
import { papers } from '@/lib/data'
import { SUBJECT_LABEL, subjectOf } from '@/lib/paperFilters'
import type { Paper } from '@/lib/types'
import styles from './Cite.module.scss'

/** Throws on an unknown id. Guides are static pages, so a wrong id stops the build. */
export function getPaper(id: string): Paper {
  const paper = papers.find((item) => item.id === id)
  if (!paper) throw new Error(`Unknown paper id "${id}". Add it to data/papers.json or fix the citation.`)
  return paper
}

/** Links to the papers behind a statement. The drawing shows who was studied. */
export default function Cite({ ids }: { ids: readonly string[] }) {
  return (
    <span className={styles.cites}>
      {ids.map((id) => {
        const paper = getPaper(id)
        const subject = subjectOf(paper)
        return (
          <Link key={id} href={`/research/${id}`} title={paper.title}>
            <SubjectMark subject={subject} size={14} />
            {shortCite(paper)}
            {paper.verification === 'search-snippet' && ' (excerpts only)'}
            <span className={styles.hidden}>, {SUBJECT_LABEL[subject].toLowerCase()}</span>
          </Link>
        )
      })}
    </span>
  )
}
