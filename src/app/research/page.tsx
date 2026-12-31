import type { Metadata } from 'next'
import Link from 'next/link'
import PaperLibrary from '@/components/research/PaperLibrary'
import { EVIDENCE_LABEL, EVIDENCE_ORDER, papers, terpenes } from '@/lib/data'
import { subjectOf, toLibraryEntry } from '@/lib/paperFilters'
import styles from './page.module.scss'

export const metadata: Metadata = {
  title: 'Research library',
  description:
    'Search the cannabis terpene studies behind this site by study type, terpene and year, including null results and safety findings.',
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function ResearchPage({ searchParams }: Props) {
  // Reading the query here renders the filtered list on the server, so shared links work without JavaScript.
  await searchParams
  const entries = papers.map(toLibraryEntry)
  const opened = papers.filter(({ verification }) => verification === 'full-text').length
  const people = papers.filter((paper) => subjectOf(paper) === 'people').length

  return (
    <PaperLibrary
      entries={entries}
      types={EVIDENCE_ORDER.map((id) => ({ id, label: EVIDENCE_LABEL[id] }))}
      terpenes={terpenes.map(({ id, name }) => ({ id, label: name })).sort((a, b) => a.label.localeCompare(b.label))}
    >
      <header className={styles.intro}>
        <h1>
          {papers.length} papers, <span>{people} in people</span>
        </h1>
        <p>
          What each study found and what it cannot tell you.{' '}
          {opened < papers.length && (
            <>
              We checked them against their abstracts{' '}
              {opened === 0 ? 'and have read none in full yet' : `and have opened ${opened} to check what we cite`}.{' '}
              <Link href="/methodology">See how we check</Link>.
            </>
          )}
        </p>
      </header>
    </PaperLibrary>
  )
}
