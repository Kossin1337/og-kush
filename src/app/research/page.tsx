import type { Metadata } from 'next'
import CheckBadge from '@/components/research/CheckBadge'
import PaperLibrary from '@/components/research/PaperLibrary'
import { EVIDENCE_LABEL, EVIDENCE_ORDER, papers, terpenes } from '@/lib/data'
import { toLibraryEntry } from '@/lib/paperFilters'
import { questionsFor } from '@/lib/paperQuestions'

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
      questions={questionsFor(papers)}
      terpenes={terpenes.map(({ id, name }) => ({ id, label: name })).sort((a, b) => a.label.localeCompare(b.label))}
    >
      <CheckBadge papers={papers} />
    </PaperLibrary>
  )
}
