'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  ANY_PINENE,
  filterOptions,
  filterRows,
  filtersToQuery,
  leadCounts,
  matchesTerpene,
  NO_FILTERS,
  parseFilters,
  shareOf,
  TOP,
  type Option,
  type Sort,
  type StrainFilters,
  type StrainRow,
} from '@/lib/strainFilters'
import { percentText } from '@/lib/strainTerpenes'
import { terpeneColor } from '@/lib/terpeneColors'
import TerpeneBar from './TerpeneBar'
import styles from './StrainExplorer.module.scss'

const MAX_COMPARE = 3
const KINDS: Option[] = [
  { value: 'measured', label: 'Measured in a lab' },
  { value: 'ranking', label: 'Order only' },
]

function Choice({
  label,
  value,
  options,
  onChange,
  any = 'Any',
}: {
  label: string
  value: string
  options: Option[]
  onChange: (value: string) => void
  /** Text of the empty choice; null when a choice is always active. */
  any?: string | null
}) {
  const groups = [...new Set(options.map(({ group }) => group))]
  const items = (wanted: string | undefined) =>
    options
      .filter(({ group }) => group === wanted)
      .map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))
  return (
    <label className={styles.choice} data-active={any !== null && value ? '' : undefined}>
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {any !== null && <option value="">{any}</option>}
        {groups.map((group) =>
          group ? (
            <optgroup key={group} label={group}>
              {items(group)}
            </optgroup>
          ) : (
            items(group)
          ),
        )}
      </select>
    </label>
  )
}

/** Names of the main terpenes, or the share or place of the terpene the list is filtered by. */
function Lead({ row, focus }: { row: StrainRow; focus: string }) {
  const found = focus ? row.terpenes.findIndex(({ id }) => matchesTerpene(id, focus)) : -1
  const name = focus === ANY_PINENE ? 'Pinene' : row.terpenes[found]?.name
  if (found < 0 || !name) {
    const names = row.terpenes
      .slice(0, TOP)
      .map((terpene, index) => (index ? terpene.name.toLowerCase() : terpene.name))
    return <>{names.join(', ')}</>
  }
  const share = shareOf(row, focus)
  return <>{share === null ? `${name}: place ${found + 1}, amount unknown` : `${name}: ${percentText(share)}`}</>
}

export default function StrainExplorer({ rows, legend }: { rows: StrainRow[]; legend: ReactNode }) {
  const params = useSearchParams()
  const reduceMotion = useReducedMotion()
  const [filters, setFilters] = useState<StrainFilters>(() => parseFilters(params))
  const [open, setOpen] = useState(false)
  const [picked, setPicked] = useState<string[]>([])

  // The address follows the filters. Links and the back button work the other way round.
  const written = useRef(params.toString())
  const address = params.toString()
  useEffect(() => {
    if (address === written.current) return
    written.current = address
    setFilters(parseFilters(new URLSearchParams(address)))
  }, [address])
  useEffect(() => {
    const query = filtersToQuery(filters)
    if (query === filtersToQuery(parseFilters(new URLSearchParams(written.current)))) return
    const timer = setTimeout(() => {
      written.current = query
      window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname)
    }, 200)
    return () => clearTimeout(timer)
  }, [filters])

  const set = (change: Partial<StrainFilters>) => setFilters((current) => ({ ...current, ...change }))

  const options = useMemo(() => filterOptions(rows), [rows])
  const visible = useMemo(() => filterRows(rows, filters), [rows, filters])
  const leads = useMemo(() => leadCounts(rows), [rows])
  // Counts on the chips answer "how many would I see", given every other filter.
  const reachable = useMemo(
    () => new Map(leadCounts(filterRows(rows, { ...filters, lead: '' })).map(({ id, count }) => [id, count])),
    [rows, filters],
  )
  const reachableTotal = [...reachable.values()].reduce((a, b) => a + b, 0)

  const hasName = options.has.find(({ value }) => value === filters.has)?.label
  const sorts: (Option & { value: Sort })[] = [
    { value: 'name', label: 'Name' },
    { value: 'lead', label: 'Leading terpene' },
    { value: 'share', label: hasName ? `Most ${hasName.toLowerCase()}` : 'Most one-sided profile' },
    { value: 'samples', label: 'Most lab results' },
  ]
  const active = (['has', 'aroma', 'kind', 'type'] as const).filter((key) => filters[key]).length
  const anyFilter = active > 0 || Boolean(filters.q.trim() || filters.lead)

  const groupOf = (row: StrainRow): string => {
    if (filters.sort === 'lead') return row.terpenes[0]?.name ?? 'No data'
    return filters.sort === 'name' && !filters.q.trim() ? row.name.charAt(0).toUpperCase() : ''
  }

  const toggle = (id: string) =>
    setPicked((current) => (current.includes(id) ? current.filter((other) => other !== id) : [...current, id]))
  const pickedRows = picked.flatMap((id) => rows.find((row) => row.id === id) ?? [])
  const compareHref = `/compare?${pickedRows.map(({ id }, index) => `${'abc'[index]}=${id}`).join('&')}`

  return (
    <>
      <div className={styles.search}>
        <div>
          <label htmlFor="strain-q">Name or nickname</label>
          <input
            id="strain-q"
            type="search"
            autoComplete="off"
            value={filters.q}
            onChange={(event) => set({ q: event.target.value })}
          />
          <fieldset className={styles.leads}>
            <legend>Leading terpene</legend>
            <div>
              <button type="button" aria-pressed={!filters.lead} onClick={() => set({ lead: '' })}>
                All <small>{reachableTotal}</small>
              </button>
              {leads.map(({ id, name }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={filters.lead === id}
                  data-empty={reachable.has(id) ? undefined : ''}
                  onClick={() => set({ lead: filters.lead === id ? '' : id })}
                >
                  <i style={{ background: terpeneColor(id) }} />
                  {name} <small>{reachable.get(id) ?? 0}</small>
                </button>
              ))}
            </div>
          </fieldset>
        </div>
        {legend}
      </div>

      <div className={styles.toolbar}>
        <p aria-live="polite">
          <strong>{visible.length}</strong> of {rows.length} strains
        </p>
        <button
          type="button"
          className={styles.more}
          aria-expanded={open}
          aria-controls="strain-filters"
          onClick={() => setOpen(!open)}
        >
          {active ? `Filters (${active})` : 'Filters'}
        </button>
        <div id="strain-filters" className={styles.choices} data-open={open ? '' : undefined}>
          <Choice label="Contains" value={filters.has} options={options.has} onChange={(has) => set({ has })} />
          <Choice label="Smell" value={filters.aroma} options={options.aroma} onChange={(aroma) => set({ aroma })} />
          <Choice label="Data" value={filters.kind} options={KINDS} onChange={(kind) => set({ kind })} />
          <Choice label="Shop label" value={filters.type} options={options.type} onChange={(type) => set({ type })} />
          <Choice
            label="Sort by"
            value={filters.sort}
            options={sorts}
            any={null}
            onChange={(sort) => set({ sort: sort as Sort })}
          />
          {anyFilter && (
            <button
              type="button"
              className={styles.clear}
              onClick={() => setFilters({ ...NO_FILTERS, sort: filters.sort })}
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {filters.type && (
        <p className={styles.note}>
          Indica, sativa and hybrid are shop labels. They do not predict which terpenes are inside.{' '}
          <a href="#shop-labels">What studies found</a>
        </p>
      )}

      {visible.length === 0 ? (
        <p className={styles.empty}>
          No strain in our data matches all of this.{' '}
          <button type="button" onClick={() => setFilters(NO_FILTERS)}>
            Show all {rows.length} strains
          </button>
        </p>
      ) : (
        <>
          <div className={styles.columns} aria-hidden="true">
            <span>Strain</span>
            <span>All reported terpenes</span>
            <span>{hasName && filters.has ? hasName : 'Main terpenes'}</span>
            <span>Label</span>
            <span>Compare</span>
          </div>
          <ul className={styles.list} data-sort={filters.sort}>
            <AnimatePresence initial={false} mode="popLayout">
              {visible.map((row, index) => {
                const group = groupOf(row)
                const previous = visible[index - 1]
                const first = group !== '' && (!previous || groupOf(previous) !== group)
                const checked = picked.includes(row.id)
                return (
                  <motion.li
                    key={row.id}
                    layout={reduceMotion ? false : 'position'}
                    initial={reduceMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={reduceMotion ? undefined : { opacity: 0, transition: { duration: 0.1 } }}
                    transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
                    data-first={first ? '' : undefined}
                  >
                    <span className={styles.group}>{first && group}</span>
                    <Link href={`/strains/${row.id}`}>{row.name}</Link>
                    <TerpeneBar segments={row.terpenes} focus={filters.has} />
                    <span className={styles.lead}>
                      <Lead row={row} focus={filters.has} />
                    </span>
                    <span className={styles.type}>{row.type ?? 'unlabelled'}</span>
                    <label className={styles.pick}>
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={!checked && picked.length >= MAX_COMPARE}
                        onChange={() => toggle(row.id)}
                      />
                      <span>
                        Compare <b>{row.name}</b>
                      </span>
                    </label>
                  </motion.li>
                )
              })}
            </AnimatePresence>
          </ul>
        </>
      )}

      <AnimatePresence>
        {pickedRows.length > 0 && (
          <motion.div
            className={styles.tray}
            role="region"
            aria-label="Strains to compare"
            initial={reduceMotion ? false : { y: '100%' }}
            animate={{ y: 0 }}
            exit={reduceMotion ? undefined : { y: '100%' }}
            transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <p>{pickedRows.map(({ name }) => name).join(', ')}</p>
            <button type="button" onClick={() => setPicked([])}>
              Clear
            </button>
            <Link href={compareHref}>
              {pickedRows.length === 1 ? 'Compare with another' : `Compare ${pickedRows.length} strains`}
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
