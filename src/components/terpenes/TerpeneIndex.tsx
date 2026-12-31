'use client'

import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import Link from 'next/link'
import { type ReactNode, useSyncExternalStore } from 'react'
import { AROMA_FAMILIES, type AromaFamily } from './aromaFamilies'
import type { Outcome } from './findings'
import { type Evidence, filtersToQuery, type IndexFilters, matches, NO_FILTERS, parseFilters } from './indexFilters'
import OutcomeTag from './OutcomeTag'
import styles from './TerpeneIndex.module.scss'

export interface TerpeneRow {
  id: string
  name: string
  aroma: string[]
  families: AromaFamily[]
  people: boolean
  reach: string
  lead: { text: string; outcome: Outcome } | null
  /** First safety finding, shown next to the lead so neither hides the other. */
  safety: string | null
  color: string
  ink: string
  /** Drawn on the server, so the browser does not download the coordinates of every molecule. */
  sketch: ReactNode
}

const EVIDENCE: { value: Evidence; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'people', label: 'Studied in people' },
  { value: 'none', label: 'Not studied in people' },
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
      layout="position"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={EASE}
      className={row.people ? styles.wide : styles.tile}
    >
      <div className={styles.field} style={{ background: row.color, color: row.ink }}>
        {row.sketch}
      </div>
      <div className={styles.text}>
        <h3>
          <Link href={`/terpenes/${row.id}`}>{row.name}</Link>
        </h3>
        {row.aroma.length > 0 && <p>Aroma: {row.aroma.join(', ')}</p>}
        {row.people && row.lead ? (
          <p className={styles.lead}>
            <OutcomeTag outcome={row.lead.outcome} /> {row.lead.text}
          </p>
        ) : (
          <p className={styles.reach}>{row.reach}</p>
        )}
        {row.safety && row.lead?.outcome !== 'safety' && (
          <p className={styles.lead}>
            <OutcomeTag outcome="safety" /> {row.safety}
          </p>
        )}
      </div>
    </motion.li>
  )
}

function Group({ title, note, rows }: { title: string; note: string; rows: TerpeneRow[] }) {
  if (rows.length === 0) return null
  return (
    <section className={styles.group}>
      <h2>{title}</h2>
      <p>{note}</p>
      <ul className={styles.list}>
        <AnimatePresence initial={false} mode="popLayout">
          {rows.map((row) => (
            <Tile key={row.id} row={row} />
          ))}
        </AnimatePresence>
      </ul>
    </section>
  )
}

export default function TerpeneIndex({ rows }: { rows: TerpeneRow[] }) {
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
          <legend>Evidence</legend>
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
      <p className={styles.status} role="status">
        {shown.length === rows.length ? `${rows.length} terpenes` : `${shown.length} of ${rows.length} terpenes`}
      </p>
      <Group
        title="Studied in people"
        note="At least one study here involved people. That does not mean it found a benefit, so read what each one reported."
        rows={shown.filter((row) => row.people)}
      />
      <Group
        title="Not studied in people"
        note="Our library holds no human study of these on their own. Results in animals or cells do not show that the same happens in people."
        rows={shown.filter((row) => !row.people)}
      />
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
