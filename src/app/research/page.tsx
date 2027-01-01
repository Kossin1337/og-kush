import type { Metadata } from 'next'
import CheckBadge from '@/components/research/CheckBadge'
import TopicWords from '@/components/research/about/TopicWords'
import PaperLibrary from '@/components/research/PaperLibrary'
import { EVIDENCE_LABEL, EVIDENCE_ORDER, papers, terpenes } from '@/lib/data'
import { toLibraryEntry } from '@/lib/paperFilters'
import { TOPIC_PAGES } from '@/lib/topicPages'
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
  return (
    <PaperLibrary
      entries={papers.map(toLibraryEntry)}
      types={EVIDENCE_ORDER.map((id) => ({ id, label: EVIDENCE_LABEL[id] }))}
      topics={
        <section id="topics" className={styles.topics} aria-labelledby="topics-title">
          <h2 id="topics-title">What do we know about cannabis and…</h2>
          <TopicWords topics={TOPIC_PAGES} />
        </section>
      }
      terpenes={terpenes.map(({ id, name }) => ({ id, label: name })).sort((a, b) => a.label.localeCompare(b.label))}
    >
      <CheckBadge papers={papers} />
    </PaperLibrary>
  )
}
