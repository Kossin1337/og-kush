import type { Metadata } from 'next'
import Link from 'next/link'
import PaperLibrary from '@/components/research/PaperLibrary'
import { EVIDENCE_LABEL, EVIDENCE_ORDER, papers, terpenes } from '@/lib/data'
import { toLibraryEntry } from '@/lib/paperFilters'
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
  const unread = papers.filter(({ verification }) => verification !== 'full-text').length

  return (
    <>
      <header className={styles.intro}>
        <h1>Research library</h1>
        <p>
          What each study found and what it cannot tell you. Findings of no effect and safety warnings get the same
          space as good news.{' '}
          {unread > 0 && (
            <>
              {unread === papers.length ? 'None' : `${papers.length - unread}`} of these {papers.length} papers{' '}
              {papers.length - unread === 1 ? 'has' : 'have'} been read in full yet.{' '}
              <Link href="/methodology">See how we check them</Link>.
            </>
          )}
        </p>
      </header>
      <PaperLibrary
        entries={entries}
        types={EVIDENCE_ORDER.map((id) => ({ id, label: EVIDENCE_LABEL[id] }))}
        terpenes={terpenes.map(({ id, name }) => ({ id, label: name })).sort((a, b) => a.label.localeCompare(b.label))}
      />
    </>
  )
}
