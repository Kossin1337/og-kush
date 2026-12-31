import type { Source, Verification } from '@/lib/types'
import page from '@/styles/page.module.scss'

export const VERIFICATION_LABEL: Record<Verification, string> = {
  'full-text': 'read in full',
  abstract: 'abstract read',
  'search-snippet': 'seen in search excerpt, not yet read in full',
  dataset: 'computed from dataset',
}

export default function SourceList({ sources }: { sources: Source[] }) {
  if (sources.length === 0) return null
  return (
    <ul className={page.sources}>
      {sources.map((source) => (
        <li key={source.url}>
          <a href={source.url}>{source.title}</a> ({source.sourceType}, {VERIFICATION_LABEL[source.verification]})
        </li>
      ))}
    </ul>
  )
}
