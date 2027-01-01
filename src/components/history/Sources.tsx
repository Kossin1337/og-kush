import type { ReactNode } from 'react'
import SourceList from '@/components/SourceList'
import type { Source } from '@/lib/types'
import { splitSources } from './check'
import styles from './Sources.module.scss'

/** The sources of one claim: first those that say it, then, quietly, pages we only read about it and excerpts we never opened. */
export default function Sources({ sources }: { sources: Source[] }) {
  const { proof, further, read } = splitSources(sources)
  return (
    <>
      <SourceList sources={proof} />
      {read.length > 0 && (
        <Further sources={read}>
          {read.length === 1 ? 'We also read this page. It is related, but it does not say this itself.' : 'We also read these pages. They are related, but they do not say this themselves.'}
        </Further>
      )}
      {further.length > 0 && (
        <Further sources={further}>
          More to read. We have not opened {further.length === 1 ? 'this one' : 'these'}, only seen {further.length === 1 ? 'it' : 'them'} in search excerpts.
        </Further>
      )}
    </>
  )
}

function Further({ sources, children }: { sources: Source[]; children: ReactNode }) {
  return (
    <div className={styles.further}>
      <p>{children}</p>
      <ul>
        {sources.map(({ url, title, sourceType }) => (
          <li key={url}>
            <a href={url}>{title}</a> ({sourceType})
          </li>
        ))}
      </ul>
    </div>
  )
}
