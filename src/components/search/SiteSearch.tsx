'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { searchSite, type SearchEntry } from '@/lib/siteSearch'
import styles from './SiteSearch.module.scss'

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

  const results = useMemo(() => (entries ? searchSite(entries, query) : []), [entries, query])
  const hasQuery = query.trim() !== ''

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

  const go = (entry: SearchEntry | undefined) => {
    if (!entry) return
    dialog.current?.close()
    router.push(entry.href)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
    if (step !== 0 && results.length > 0) {
      event.preventDefault()
      setActive((index) => (index + step + results.length) % results.length)
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      go(results[active])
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
              placeholder="Strain, terpene, aroma or author"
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
          <ul id={listId} role="listbox" aria-label="Results">
            {results.map((entry, index) => (
              <li
                key={entry.href}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === active}
                onPointerMove={() => setActive(index)}
                onClick={() => go(entry)}
              >
                {entry.kind === 'Strain' && (
                  // eslint-disable-next-line @next/next/no-img-element -- small, already compressed
                  <img src={entry.href.replace('/strains/', '/blooms/') + '.webp'} alt="" width={40} height={40} />
                )}
                <span>{entry.title}</span>
                <small>{entry.kind}</small>
              </li>
            ))}
          </ul>
          <p role="status" className={styles.status}>
            {failed && 'Search could not load. Check your connection, then open search again.'}
            {!failed && !entries && hasQuery && 'Loading'}
            {entries && hasQuery && results.length === 0 && `Nothing found for “${query}”. Try a shorter word.`}
          </p>
        </div>
      </dialog>
    </>
  )
}
