'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { type ReactNode, useEffect, useMemo, useState } from 'react'
import {
  type FindingTag,
  filtersToQuery,
  groupEntries,
  type LibraryEntry,
  matchesFilters,
  NO_FILTERS,
  type PaperFilters,
  parseFilters,
  type Sort,
  SORT_LABEL,
  sortEntries,
  type Subject,
  SUBJECT_LABEL,
  SUBJECT_NOTE,
  TAG_LABEL,
  topicLabel,
} from '@/lib/paperFilters'
import EvidenceField from './EvidenceField'
import FindingTags from './FindingTags'
import SubjectMark from './SubjectMark'
import styles from './PaperLibrary.module.scss'
import { useUrlQuery } from './useUrlQuery'

export interface Choice {
  id: string
  label: string
}

interface Props {
  entries: LibraryEntry[]
  /** Study types in evidence order. */
  types: Choice[]
  terpenes: Choice[]
  /** The page's opening, so chart and filters share its light. */
  children: ReactNode
}

/** Long groups start short. Every entry stays in the HTML, so search engines and no-script readers get all of it. */
const FIRST = 8

const papersText = (count: number) => (count === 1 ? '1 paper' : `${count} papers`)

function Select({
  label,
  name,
  value,
  any,
  options,
  onChange,
}: {
  label: string
  name: string
  value: string
  any?: string
  options: Choice[]
  onChange: (value: string) => void
}) {
  return (
    <label>
      {label}
      <select name={name} value={value} onChange={(event) => onChange(event.target.value)}>
        {any && <option value="">{any}</option>}
        {options.map(({ id, label: text }) => (
          <option key={id} value={id}>
            {text}
          </option>
        ))}
      </select>
    </label>
  )
}

export default function PaperLibrary({ entries, types, terpenes, children }: Props) {
  const router = useRouter()
  const [query, setQuery] = useUrlQuery()
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState<string[]>([])
  const filters = parseFilters(new URLSearchParams(query))

  // Old links pointed at /research#paper-id. Those papers now have their own page.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (id && entries.some((entry) => entry.id === id)) router.replace(`/research/${id}`)
  }, [entries, router])

  const update = (change: Partial<PaperFilters>) => setQuery(filtersToQuery({ ...filters, ...change }))
  const toggleTag = (tag: FindingTag) =>
    update({ tags: filters.tags.includes(tag) ? filters.tags.filter((t) => t !== tag) : [...filters.tags, tag] })
  const withSubject = (who: Subject): PaperFilters => ({ ...filters, who: filters.who === who ? '' : who })

  const options = useMemo(() => {
    const count = (test: (entry: LibraryEntry) => boolean) => entries.filter(test).length
    const withCount = (choices: Choice[], test: (entry: LibraryEntry, id: string) => boolean) =>
      choices
        .map((choice) => ({ ...choice, total: count((entry) => test(entry, choice.id)) }))
        .filter(({ total }) => total > 0)
        .map(({ id, label, total }) => ({ id, label: `${label} (${total})` }))
    const topics = [...new Set(entries.flatMap((entry) => entry.topics))].sort()
    const years = [...new Set(entries.flatMap(({ year }) => year ?? []))].sort((a, b) => b - a)
    return {
      types: withCount(types, (entry, id) => entry.level === id),
      terpenes: withCount(terpenes, (entry, id) => entry.terpenes.includes(id)),
      topics: withCount(
        topics.map((id) => ({ id, label: topicLabel(id) })),
        (entry, id) => entry.topics.includes(id),
      ),
      years: withCount(
        years.map((year) => ({ id: String(year), label: `${year} or later` })),
        (entry, id) => (entry.year ?? 0) >= Number(id),
      ),
    }
  }, [entries, types, terpenes])

  const visible = entries.filter((entry) => matchesFilters(entry, filters))
  const groups = groupEntries(sortEntries(visible, filters.sort), filters.sort)
  const typeLabel = (id: string) => types.find((type) => type.id === id)?.label ?? id
  const terpeneLabel = (id: string) => terpenes.find((terpene) => terpene.id === id)?.label ?? id.replace(/-/g, ' ')

  const active: { key: string; label: string; clear: Partial<PaperFilters> }[] = [
    ...(filters.q.trim() ? [{ key: 'q', label: `“${filters.q.trim()}”`, clear: { q: '' } }] : []),
    ...(filters.who ? [{ key: 'who', label: SUBJECT_LABEL[filters.who], clear: { who: '' as const } }] : []),
    ...(filters.type ? [{ key: 'type', label: typeLabel(filters.type), clear: { type: '' } }] : []),
    ...(filters.terpene ? [{ key: 'terpene', label: terpeneLabel(filters.terpene), clear: { terpene: '' } }] : []),
    ...(filters.topic ? [{ key: 'topic', label: topicLabel(filters.topic), clear: { topic: '' } }] : []),
    ...(filters.since ? [{ key: 'since', label: `${filters.since} or later`, clear: { since: null } }] : []),
    ...filters.tags.map((tag) => ({
      key: tag,
      label: TAG_LABEL[tag],
      clear: { tags: filters.tags.filter((t) => t !== tag) },
    })),
  ]
  const inPanel = active.filter(({ key }) => ['type', 'terpene', 'topic', 'since'].includes(key)).length

  return (
    <>
      <div className={styles.stage}>
        {children}
        <EvidenceField
          entries={entries}
          matching={new Set(visible.map(({ id }) => id))}
          active={filters.who}
          hrefFor={(subject) => `/research?${filtersToQuery(withSubject(subject))}`}
          onPick={(subject) => update({ who: withSubject(subject).who })}
        />
        <form className={styles.controls} action="/research" role="search" onSubmit={(event) => event.preventDefault()}>
          <div className={styles.top}>
            <label className={styles.search}>
              <span className={styles.spoken}>Search papers</span>
              <input
                type="search"
                name="q"
                value={filters.q}
                placeholder="Search papers: “sleep”, “rats” or an author"
                onChange={(event) => update({ q: event.target.value })}
              />
            </label>
          </div>
          <div className={styles.toggles}>
            <label>
              <input
                type="checkbox"
                name="who"
                value="people"
                checked={filters.who === 'people'}
                onChange={() => update({ who: withSubject('people').who })}
              />
              Human evidence only
            </label>
            <label>
              <input
                type="checkbox"
                name="tag"
                value="null"
                checked={filters.tags.includes('null')}
                onChange={() => toggleTag('null')}
              />
              No effect found
            </label>
            <label>
              <input
                type="checkbox"
                name="tag"
                value="safety"
                checked={filters.tags.includes('safety')}
                onChange={() => toggleTag('safety')}
              />
              Safety findings
            </label>
            <button
              type="button"
              className={styles.more}
              aria-expanded={open}
              aria-controls="paper-filters"
              onClick={() => setOpen(!open)}
            >
              {open ? 'Fewer filters' : 'More filters'}
              {inPanel > 0 && ` (${inPanel} on)`}
            </button>
          </div>
          <div className={styles.panel} id="paper-filters" data-open={open || undefined}>
            <Select
              label="Study type"
              name="type"
              value={filters.type}
              any="Any study type"
              options={options.types}
              onChange={(type) => update({ type })}
            />
            <Select
              label="Terpene"
              name="terpene"
              value={filters.terpene}
              any="Any terpene"
              options={options.terpenes}
              onChange={(terpene) => update({ terpene })}
            />
            {options.topics.length > 0 && (
              <Select
                label="Topic"
                name="topic"
                value={filters.topic}
                any="Any topic"
                options={options.topics}
                onChange={(topic) => update({ topic })}
              />
            )}
            <Select
              label="Published"
              name="since"
              value={filters.since ? String(filters.since) : ''}
              any="Any year"
              options={options.years}
              onChange={(since) => update({ since: since ? Number(since) : null })}
            />
            <Select
              label="Sort by"
              name="sort"
              value={filters.sort}
              options={Object.entries(SORT_LABEL).map(([id, label]) => ({ id, label }))}
              onChange={(sort) => update({ sort: sort as Sort })}
            />
          </div>
          <noscript>
            <button type="submit">Apply filters</button>
          </noscript>
        </form>
      </div>

      <div className={styles.body}>
        <div className={styles.status}>
          <p aria-live="polite">
            {visible.length === entries.length
              ? `All ${papersText(entries.length)}`
              : `${visible.length} of ${papersText(entries.length)}`}
          </p>
          {active.length > 0 && (
            <ul>
              {active.map(({ key, label, clear }) => (
                <li key={key}>
                  <button type="button" onClick={() => update(clear)} aria-label={`Remove filter: ${label}`}>
                    {label}
                    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                      <path d="M1 1l8 8M9 1L1 9" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  className={styles.clear}
                  onClick={() => setQuery(filtersToQuery({ ...NO_FILTERS, sort: filters.sort }))}
                >
                  Clear all
                </button>
              </li>
            </ul>
          )}
        </div>

        {visible.length === 0 && (
          <div className={styles.empty}>
            <h2>No papers match</h2>
            <p>
              That can mean nobody has studied it, or that we have not added the study yet.
              {filters.who === 'people' && ' Many terpenes have never been tested in people.'} Remove a filter above to
              widen the search.
            </p>
          </div>
        )}

        {groups.map((group) => {
          // A leftover of one or two papers is not worth a button.
          const folded = groups.length > 1 && group.entries.length > FIRST + 2 && !expanded.includes(group.key)
          return (
            <section key={group.key} className={styles.group}>
              <header>
                <h2>
                  {group.subject && <SubjectMark subject={group.subject} size={56} />}
                  {group.heading}
                </h2>
                {group.subject && <p>{SUBJECT_NOTE[group.subject]}</p>}
              </header>
              <ul>
                {group.entries.map((entry, index) => (
                  <li
                    key={entry.id}
                    id={entry.id}
                    hidden={folded && index >= FIRST}
                    data-result={entry.tags.find((tag) => tag !== 'entourage')}
                  >
                    <div className={styles.meta}>
                      <strong>
                        {!group.subject && <SubjectMark subject={entry.subject} size={18} />}
                        {typeLabel(entry.level)}
                      </strong>
                      <FindingTags tags={entry.tags} />
                    </div>
                    <p className={styles.finding}>{entry.finding}</p>
                    {entry.limitations && (
                      <p className={styles.limits}>
                        <strong>Keep in mind:</strong> {entry.limitations}
                      </p>
                    )}
                    <h3>
                      <Link href={`/research/${entry.id}`}>{entry.title}</Link>{' '}
                      <span>{[entry.journal, entry.year].filter(Boolean).join(', ')}</span>
                    </h3>
                  </li>
                ))}
              </ul>
              {folded && (
                <button type="button" className={styles.expand} onClick={() => setExpanded([...expanded, group.key])}>
                  Show all {group.entries.length} papers
                </button>
              )}
            </section>
          )
        })}
      </div>
    </>
  )
}
