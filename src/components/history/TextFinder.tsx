'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { begins, findEntries } from '@/lib/textFind'
import styles from './TextFinder.module.scss'

const all = <Kind extends HTMLElement>(what: string) => [...document.querySelectorAll<Kind>(what)]

/** Leaves only the lines of the text page that match. The page itself comes from the server and is complete without it. */
export default function TextFinder() {
  const id = useId()
  const form = useRef<HTMLFormElement>(null)
  const input = useRef<HTMLInputElement>(null)
  /** Chapters that were closed before the search opened them. */
  const shut = useRef<HTMLDetailsElement[] | null>(null)
  const [query, setQuery] = useState('')
  const [answer, setAnswer] = useState('')

  const search = (next: string) => {
    setQuery(next)
    const asked = next.trim()
    const rows = all('[data-find]')
    const chapters = all<HTMLDetailsElement>('[data-fold]')
    const { found, inText } = asked ? findEntries(asked, rows.map((row) => ({ row, short: row.dataset.find!, whole: () => row.textContent ?? '' }))) : { found: [], inText: false }
    const kept = new Set(found.map(({ row }) => row))
    for (const row of rows) row.hidden = asked !== '' && !kept.has(row)
    if (asked && !shut.current) {
      shut.current = chapters.filter(({ open }) => !open)
      form.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
    for (const chapter of chapters) {
      const empty = asked !== '' && !chapter.querySelector('[data-find]:not([hidden])')
      ;(chapter.parentElement as HTMLElement).hidden = empty
      if (asked) chapter.open = true
    }
    for (const part of all('[data-part]')) part.hidden = asked !== '' && !part.querySelector('[data-find]:not([hidden])')
    for (const aside of all('[data-aside]')) aside.hidden = asked !== ''
    if (!asked) {
      for (const chapter of shut.current ?? []) chapter.open = false
      shut.current = null
    }
    const count = found.length === 1 ? 'One entry' : `${found.length} entries`
    setAnswer(!asked ? '' : found.length === 0 ? `Nothing here mentions “${asked}”. Try fewer letters.` : inText ? `No name, place or date like that. ${count} ${found.length === 1 ? 'mentions' : 'mention'} it.` : count)
  }

  // A link to an entry leads to it, also when the search has hidden it.
  const latest = useRef(search)
  useEffect(() => {
    latest.current = search
  })
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="#"]')
      const target = link && document.getElementById(decodeURIComponent(link.hash.slice(1)))
      if (target && target.closest('[hidden]')) latest.current('')
    }
    // On the window, so that it comes before the chapter is opened for the link.
    window.addEventListener('click', onClick, true)
    return () => window.removeEventListener('click', onClick, true)
  }, [])

  return (
    <form
      ref={form}
      id="find"
      className={styles.finder}
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        // Enter opens the line with that name, or else the first that was found, and goes there.
        const rows = query.trim() ? all('[data-find]:not([hidden])') : []
        const first = (rows.find((row) => begins(query, row.dataset.find!)) ?? rows[0])?.querySelector<HTMLDetailsElement>('details')
        if (!first) return
        first.open = true
        first.querySelector('summary')?.focus()
      }}
    >
      <label htmlFor={id}>Find a strain, a place or a year</label>
      <div>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="8.5" cy="8.5" r="6" />
          <path d="m13 13 5 5" />
        </svg>
        <input ref={input} id={id} type="text" autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="search" placeholder="Haze, Amsterdam, 1994" value={query} onChange={(event) => search(event.target.value)} onKeyDown={(event) => event.key === 'Escape' && query && search('')} />
        {query && (
          <button
            type="button"
            aria-label="Empty the field"
            onClick={() => {
              search('')
              input.current?.focus()
            }}
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="m5 5 10 10M15 5 5 15" />
            </svg>
          </button>
        )}
      </div>
      <p role="status">{answer}</p>
    </form>
  )
}
