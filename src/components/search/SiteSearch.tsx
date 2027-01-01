'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { groupHits, type SearchEntry, type SearchGroup, type SearchHit, type SearchKind, searchSite } from '@/lib/siteSearch'
import { terpeneColor } from '@/lib/terpeneColors'
import { fieldOf } from '../terpenes/ink'
import styles from './SiteSearch.module.scss'

const HEADING: Record<SearchKind, string> = {
  Strain: 'Strains',
  Terpene: 'Terpenes',
  Page: 'Guides and pages',
  History: 'Family tree and map',
  Paper: 'Papers',
}

const terpeneField = (href: string) => {
  const { background, ink } = fieldOf(terpeneColor(href.replace('/terpenes/', '')))
  return { background, color: ink }
}

/** Before anything is typed: the most sampled strains and every terpene. */
const suggestions = (entries: SearchEntry[]): SearchGroup[] => [
  { kind: 'Strain', hits: entries.filter(({ popular }) => popular), total: 0 },
  { kind: 'Terpene', hits: entries.filter(({ kind }) => kind === 'Terpene').slice(0, 8), total: 0 },
]

/** Search button plus dialog. Opens with the button, "/" or Ctrl/Cmd+K. */
export default function SiteSearch() {
  const router = useRouter()
  const listId = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const requested = useRef(false)
  const [entries, setEntries] = useState<SearchEntry[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  const hasQuery = query.trim() !== ''
  const groups = useMemo(() => {
    if (!entries) return []
    return hasQuery ? groupHits(searchSite(entries, query)) : suggestions(entries)
  }, [entries, query, hasQuery])
  const results = groups.flatMap(({ hits }) => hits)
  const papers = groups.find(({ kind }) => kind === 'Paper')
  // The library looks for the words as typed, so a slip is replaced by what it was taken for.
  const paperQuery = results[0]?.close ? results[0].title : query.trim()

  const load = async () => {
    if (requested.current) return
    requested.current = true
    setFailed(false)
    try {
      const response = await fetch('/search-index.json')
      if (!response.ok) throw new Error(String(response.status))
      setEntries((await response.json()) as SearchEntry[])
    } catch {
      requested.current = false
      setFailed(true)
    }
  }

  const open = () => {
    if (document.querySelector('dialog[open]')) return
    dialog.current?.showModal()
    void load()
  }

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      const typing = (event.target as HTMLElement | null)?.closest('input, select, textarea, [contenteditable]')
      const shortcut = (event.key === 'k' && (event.metaKey || event.ctrlKey)) || (event.key === '/' && !typing)
      if (!shortcut) return
      event.preventDefault()
      open()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const go = (entry: SearchHit | undefined) => {
    if (!entry) return
    dialog.current?.close()
    router.push(entry.href)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
    if (step !== 0 && results.length > 0) {
      event.preventDefault()
      const next = (active + step + results.length) % results.length
      setActive(next)
      document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: 'nearest' })
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      if (hasQuery || active > 0) go(results[active])
    }
  }

  return (
    <>
      <button type="button" className={styles.trigger} onClick={open}>
        Search
      </button>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label="Search the site"
        onClose={() => setQuery('')}
        onClick={(event) => event.target === dialog.current && dialog.current?.close()}
      >
        <div className={styles.panel}>
          <div className={styles.bar}>
            <input
              type="text"
              role="combobox"
              aria-label="Search strains, terpenes and papers"
              aria-expanded={results.length > 0}
              aria-controls={listId}
              aria-activedescendant={results[active] ? `${listId}-${active}` : undefined}
              autoComplete="off"
              autoFocus
              placeholder="Strain, smell or author"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setActive(0)
              }}
              onKeyDown={onKeyDown}
            />
            <button type="button" onClick={() => dialog.current?.close()}>
              Close
            </button>
          </div>
          <div id={listId} role="listbox" aria-label="Results" className={styles.results} data-kind={hasQuery ? 'results' : 'ideas'}>
            {groups.map(({ kind, hits }) => (
              <div key={kind} role="group" aria-label={hasQuery ? HEADING[kind] : `Suggested ${kind.toLowerCase()}s`} className={styles.group} data-kind={kind}>
                <span className={styles.heading} aria-hidden="true">
                  {!hasQuery && kind === 'Strain' ? 'Most sampled strains' : HEADING[kind]}
                </span>
                {hits.map((hit) => {
                  const index = results.indexOf(hit)
                  return (
                    <div
                      key={hit.href}
                      id={`${listId}-${index}`}
                      role="option"
                      aria-selected={index === active && (hasQuery || active > 0)}
                      className={styles.option}
                      style={kind === 'Terpene' ? terpeneField(hit.href) : undefined}
                      onPointerMove={() => setActive(index)}
                      onClick={() => go(hit)}
                    >
                      {kind === 'Strain' && (
                        // eslint-disable-next-line @next/next/no-img-element -- already compressed
                        <img src={hit.href.replace('/strains/', '/blooms/') + '.webp'} alt="" width={120} height={120} />
                      )}
                      <span>{hit.title}</span>
                      {hit.knownAs && <small>{hit.knownAs}</small>}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
          {papers && papers.total > papers.hits.length && (
            <Link className={styles.more} href={`/research?q=${encodeURIComponent(paperQuery)}`} onClick={() => dialog.current?.close()}>
              All {papers.total} papers that match
            </Link>
          )}
          <p role="status" className={styles.status}>
            {failed && 'Search could not load. Check your connection, then open search again.'}
            {!failed && !entries && hasQuery && 'Loading'}
            {entries && hasQuery && results.length === 0 && `Nothing found for “${query}”. Try a strain, a terpene or a smell, such as citrus.`}
          </p>
        </div>
      </dialog>
    </>
  )
}
