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
  const statuses = new Set(sources.map(({ verification }) => verification))
  // One status for the whole list is said once, below it.
  const shared = sources.length > 1 && statuses.size === 1 ? sources[0]!.verification : null
  const list = (
    <ul className={page.sources}>
      {sources.map((source) => (
        <li key={source.url}>
          <a href={source.url}>{source.title}</a> ({source.sourceType}
          {!shared && `, ${VERIFICATION_LABEL[source.verification]}`})
        </li>
      ))}
    </ul>
  )
  if (!shared) return list
  return (
    <>
      {list}
      <p className={page.sourceStatus}>All {VERIFICATION_LABEL[shared]}.</p>
    </>
  )
}
