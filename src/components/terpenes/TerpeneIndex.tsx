'use client'

import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import Link from 'next/link'
import { type CSSProperties, type ReactNode, useSyncExternalStore } from 'react'
import { AROMA_FAMILIES, type AromaFamily } from './aromaFamilies'
import type { HumanReach, Outcome } from './findings'
import { type Evidence, filtersToQuery, type IndexFilters, matches, NO_FILTERS, parseFilters } from './indexFilters'
import OutcomeTag from './OutcomeTag'
import styles from './TerpeneIndex.module.scss'

export interface TerpeneRow {
  id: string
  name: string
  aroma: string[]
  families: AromaFamily[]
  human: HumanReach
  reach: string
  lead: { text: string; outcome: Outcome; about?: string } | null
  /** First safety finding, shown next to the lead so neither hides the other. */
  safety: { text: string; about?: string } | null
  /** Colour field and ink, worked out on the server. */
  lit: { style: CSSProperties; 'data-tone': 'dark' | 'light' }
  /** Drawn on the server, so the browser does not download the coordinates of every molecule. */
  sketch: ReactNode
}

const GROUPS: { value: HumanReach; title: string; note: string }[] = [
  {
    value: 'alone',
    title: 'Studied in people',
    note: 'People were given or exposed to the terpene itself at least once. That does not mean it did any good, so read what each study reported.',
  },
  {
    value: 'mixture',
    title: 'Only in a mixture',
    note: 'People got it together with other substances. Nobody can tell which one did the work.',
  },
  {
    value: 'none',
    title: 'Not studied in people',
    note: 'Our library holds no human study of these. Results in animals or cells do not show that the same happens in people.',
  },
]
const EVIDENCE: { value: Evidence; label: string }[] = [
  { value: 'all', label: 'All' },
  ...GROUPS.map(({ value, title }) => ({ value, label: title })),
]

const EASE = { type: 'spring', duration: 0.5, bounce: 0.1 } as const

// The URL is the state. It is read this way so the server can still send every terpene as HTML.
const listeners = new Set<() => void>()
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  window.addEventListener('popstate', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('popstate', listener)
  }
}
const setFilters = (filters: IndexFilters) => {
  const query = filtersToQuery(filters)
  window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname)
  listeners.forEach((listener) => listener())
}

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

function Tile({ row }: { row: TerpeneRow }) {
  return (
    <motion.li
      id={row.id}
      data-morph="field"
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={EASE}
      className={row.human === 'none' ? styles.tile : styles.wide}
      {...row.lit}
    >
      <motion.div layout="position" transition={EASE} className={styles.inside}>
        <div className={styles.name}>
          <h3>
            <Link href={`/terpenes/${row.id}`}>{row.name}</Link>
          </h3>
          {row.aroma.length > 0 && <p>Smells {row.aroma.join(', ')}</p>}
        </div>
        <div className={styles.drawing}>{row.sketch}</div>
        {row.human !== 'none' && row.lead ? (
          <div className={styles.found}>
            <Finding outcome={row.lead.outcome} about={row.lead.about} text={row.lead.text} />
            {row.safety && row.lead.outcome !== 'safety' && <Finding outcome="safety" {...row.safety} />}
          </div>
        ) : (
          <div className={styles.found}>
            <p>{row.reach}</p>
            {row.safety && <Finding outcome="safety" {...row.safety} />}
          </div>
        )}
      </motion.div>
    </motion.li>
  )
}

const Finding = ({ outcome, about, text }: { outcome: Outcome; about?: string; text: string }) => (
  <p>
    <OutcomeTag outcome={outcome} about={about} /> {text}
  </p>
)

function Group({ title, note, rows }: { title: string; note: string; rows: TerpeneRow[] }) {
  if (rows.length === 0) return null
  return (
    <section className={styles.group}>
      <header>
        <h2>{title}</h2>
        <p>{note}</p>
      </header>
      <ul className={styles.wall}>
        <AnimatePresence initial={false} mode="popLayout">
          {rows.map((row) => (
            <Tile key={row.id} row={row} />
          ))}
        </AnimatePresence>
      </ul>
    </section>
  )
}

/** `children` is the page's opening, so its light runs on behind the filters. */
export default function TerpeneIndex({ rows, children }: { rows: TerpeneRow[]; children: ReactNode }) {
  const query = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => '',
  )
  const filters = parseFilters(query)
  const shown = rows.filter((row) => matches(row, filters))
  // Counts follow the other filter, so a button never promises more than it shows.
  const count = (change: Partial<IndexFilters>) => rows.filter((row) => matches(row, { ...filters, ...change })).length
  const families = AROMA_FAMILIES.filter((family) => rows.some((row) => row.families.includes(family)))

  return (
    <MotionConfig reducedMotion="user">
      <div className={styles.stage} data-night="">
        {children}
        <div className={styles.filters}>
        <fieldset>
          <legend>Smell</legend>
          <button type="button" aria-pressed={!filters.aroma} onClick={() => setFilters({ ...filters, aroma: '' })}>
            Any
          </button>
          {families.map((family) => (
            <button
              key={family}
              type="button"
              aria-pressed={filters.aroma === family}
              onClick={() => setFilters({ ...filters, aroma: filters.aroma === family ? '' : family })}
            >
              {capital(family)} <span>{count({ aroma: family })}</span>
            </button>
          ))}
        </fieldset>
        <fieldset>
          <legend>Tested in whom</legend>
          {EVIDENCE.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={filters.evidence === value}
              onClick={() => setFilters({ ...filters, evidence: value })}
            >
              {label} <span>{count({ evidence: value })}</span>
            </button>
          ))}
        </fieldset>
        </div>
      </div>
      <p className={styles.status} role="status">
        {shown.length === rows.length ? `${rows.length} terpenes` : `${shown.length} of ${rows.length} terpenes`}
      </p>
      {GROUPS.map(({ value, title, note }) => (
        <Group key={value} title={title} note={note} rows={shown.filter((row) => row.human === value)} />
      ))}
      {shown.length === 0 && (
        <div className={styles.empty}>
          <p>No terpene fits both filters.</p>
          <button type="button" onClick={() => setFilters(NO_FILTERS)}>
            Show all terpenes
          </button>
        </div>
      )}
    </MotionConfig>
  )
}
