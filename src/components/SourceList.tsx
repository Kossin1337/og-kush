import type { Source, Verification } from '@/lib/types'
import page from '@/styles/page.module.scss'

export const VERIFICATION_LABEL: Record<Verification, string> = {
  'full-text': 'opened and checked',
  abstract: 'abstract read',
  'search-snippet': 'seen in a search excerpt only',
  dataset: 'computed from dataset',
}

const statusOf = ({ verification, states }: Source) => (states === false ? 'related, but does not say this itself' : VERIFICATION_LABEL[verification])

export default function SourceList({ sources }: { sources: Source[] }) {
  if (sources.length === 0) return null
  const statuses = new Set(sources.map(statusOf))
  // One status for the whole list is said once, below it.
  const shared = sources.length > 1 && statuses.size === 1 ? statusOf(sources[0]!) : null
  const list = (
    <ul className={page.sources}>
      {sources.map((source) => (
        <li key={source.url}>
          <a href={source.url}>{source.title}</a> ({source.sourceType}
          {!shared && `, ${statusOf(source)}`})
        </li>
      ))}
    </ul>
  )
  if (!shared) return list
  return (
    <>
      {list}
      <p className={page.sourceStatus}>All {shared}.</p>
    </>
  )
}
