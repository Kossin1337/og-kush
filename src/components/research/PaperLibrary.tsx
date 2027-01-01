'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import {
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
  SUBJECTS,
  TAG_LABEL,
  topicLabel,
} from '@/lib/paperFilters'
import { type PaperResult, RESULT_LABEL, RESULTS } from '@/lib/paperResult'
import { resultSentence } from '@/lib/paperSentence'
import EvidenceField from './EvidenceField'
import ResultMark from './ResultMark'
import SubjectMark from './SubjectMark'
import styles from './PaperLibrary.module.scss'
import { useCrossing } from './useCrossing'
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
  /** Stands under the sentence, for example how the papers were checked. */
  children: ReactNode
  /** Ways in by question, above the papers until a filter is set. */
  topics?: ReactNode
}

/** Long groups start short. Every entry stays in the HTML, so search engines and no-script readers get all of it. */
const FIRST = 8

const QUESTIONS: { sort: Sort; also?: Sort; label: string; rest?: string }[] = [
  { sort: 'evidence', also: 'title', label: 'Who', rest: ' was studied' },
  { sort: 'found', label: 'What', rest: ' was found' },
  { sort: 'newest', also: 'oldest', label: 'When' },
]

const KEY_LABEL: Record<PaperResult, string> = {
  safety: 'Safety',
  null: 'No effect',
  mixed: 'Mixed',
  effect: 'An effect',
  measured: 'Measured',
}

const RESULT_NOTE: Record<PaperResult, string> = {
  safety: 'Harm, or a sign of it. These count as much as any good news.',
  null: 'Someone looked for an effect and did not see one.',
  mixed: 'Better on one measure and not on another, or studies that disagree.',
  effect: 'Something changed. In a dish or a mouse, that is not a benefit for people.',
  measured: 'These describe plants, products, smells or uptake. They test no effect.',
}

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

export default function PaperLibrary({ entries, types, terpenes, children, topics }: Props) {
  const router = useRouter()
  const [query, setQuery] = useUrlQuery()
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState<string[]>([])
  const list = useRef<HTMLDivElement>(null)
  const filters = useMemo(() => parseFilters(new URLSearchParams(query)), [query])

  // Old links pointed at /research#paper-id. Those papers now have their own page.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (id && entries.some((entry) => entry.id === id)) router.replace(`/research/${id}`)
  }, [entries, router])

  const update = (change: Partial<PaperFilters>) => {
    setQuery(filtersToQuery({ ...filters, ...change }))
    // The list has changed, so start it from the top. Side by side, the page itself starts there.
    const papers = list.current
    if (papers && papers.getBoundingClientRect().top < 0) {
      window.scrollTo({ top: window.matchMedia('(min-width: 68rem)').matches ? 0 : papers.offsetTop - 220, behavior: 'instant' })
    }
  }
  const toggleSubject = (who: Subject) => update({ who: filters.who === who ? '' : who })
  const toggleFound = (result: PaperResult) =>
    update({ found: filters.found.includes(result) ? filters.found.filter((item) => item !== result) : [...filters.found, result] })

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

  const visible = useMemo(() => entries.filter((entry) => matchesFilters(entry, filters)), [entries, filters])
  const matching = useMemo(() => new Set(visible.map(({ id }) => id)), [visible])
  const groups = groupEntries(sortEntries(visible, filters.sort), filters.sort)
  // The chart shows where in the library the reader is.
  const here = useCrossing(list, 'li[data-paper]', `${query} ${expanded.length}`, 30)

  const typeLabel = (id: string) => types.find((type) => type.id === id)?.label ?? id
  const terpeneLabel = (id: string) => terpenes.find((terpene) => terpene.id === id)?.label ?? id.replace(/-/g, ' ')
  const sentence = resultSentence(visible, filters, terpeneLabel)

  const active: { key: string; label: string; clear: Partial<PaperFilters> }[] = [
    ...(filters.q.trim() ? [{ key: 'q', label: `“${filters.q.trim()}”`, clear: { q: '' } }] : []),
    ...(filters.who ? [{ key: 'who', label: SUBJECT_LABEL[filters.who], clear: { who: '' as const } }] : []),
    ...(filters.type ? [{ key: 'type', label: typeLabel(filters.type), clear: { type: '' } }] : []),
    ...(filters.terpene ? [{ key: 'terpene', label: terpeneLabel(filters.terpene), clear: { terpene: '' } }] : []),
    ...(filters.topic ? [{ key: 'topic', label: topicLabel(filters.topic), clear: { topic: '' } }] : []),
    ...(filters.since ? [{ key: 'since', label: `${filters.since} or later`, clear: { since: null } }] : []),
    ...filters.found.map((result) => ({
      key: result,
      label: RESULT_LABEL[result],
      clear: { found: filters.found.filter((item) => item !== result) },
    })),
  ]
  const inPanel = active.filter(({ key }) => ['type', 'terpene', 'topic', 'since'].includes(key)).length

  return (
    <div className={styles.library} data-filtered={active.length > 0 || undefined}>
      <div className={styles.desk}>
        <header className={styles.intro}>
          <h1 data-length={sentence.length < 32 ? 'short' : sentence.length < 56 ? 'medium' : 'long'}>{sentence}</h1>
          <p className={styles.spoken} role="status">
            {sentence}
          </p>
          {children}
        </header>

        <form className={styles.controls} action="/research" role="search" onSubmit={(event) => event.preventDefault()}>
          <label className={styles.search}>
            <span className={styles.spoken}>Search papers</span>
            <input
              type="search"
              name="q"
              value={filters.q}
              placeholder="Try “sleep”, “rats” or an author"
              onChange={(event) => update({ q: event.target.value })}
            />
          </label>
          <button
            type="button"
            className={styles.more}
            aria-expanded={open}
            aria-controls="paper-filters"
            onClick={() => setOpen(!open)}
          >
            {open ? 'Close filters' : 'More filters'}
            {inPanel > 0 && ` (${inPanel})`}
          </button>
          <div className={styles.panel} id="paper-filters" data-open={open || undefined}>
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
              label="Study type"
              name="type"
              value={filters.type}
              any="Any study type"
              options={options.types}
              onChange={(type) => update({ type })}
            />
            <Select
              label="Published"
              name="since"
              value={filters.since ? String(filters.since) : ''}
              any="Any year"
              options={options.years}
              onChange={(since) => update({ since: since ? Number(since) : null })}
            />
            <Select
              label="List order"
              name="sort"
              value={filters.sort}
              options={Object.entries(SORT_LABEL).map(([id, label]) => ({ id, label }))}
              onChange={(sort) => update({ sort: sort as Sort })}
            />
          </div>

          <fieldset className={styles.results}>
            <legend className={styles.spoken}>Show only these papers</legend>
            <label>
              <input
                type="checkbox"
                name="who"
                value="people"
                checked={filters.who === 'people'}
                onChange={() => toggleSubject('people')}
              />
              <SubjectMark subject="people" size={16} />
              In people
            </label>
            {RESULTS.map((result) => (
              <label key={result}>
                <input
                  type="checkbox"
                  name="tag"
                  value={result}
                  checked={filters.found.includes(result)}
                  onChange={() => toggleFound(result)}
                />
                <ResultMark result={result} size={17} />
                {KEY_LABEL[result]}
              </label>
            ))}
          </fieldset>
          <noscript>
            <button type="submit">Apply filters</button>
          </noscript>
        </form>

        <div className={styles.chart}>
          <fieldset className={styles.questions}>
            <legend className={styles.spoken}>Sort the papers by</legend>
            {QUESTIONS.map(({ sort, also, label, rest }) => (
              <label key={sort}>
                <input
                  type="radio"
                  name="question"
                  checked={filters.sort === sort || filters.sort === also}
                  onChange={() => update({ sort })}
                />
                <span>
                  {label}
                  {rest && <span>{rest}</span>}?
                </span>
              </label>
            ))}
          </fieldset>
          <div className={styles.marks}>
            <EvidenceField
              entries={entries}
              matching={matching}
              sort={filters.sort}
              active={filters.sort === 'found' ? filters.found : [filters.who]}
              onPick={(key) =>
                filters.sort === 'found'
                  ? toggleFound(key as PaperResult)
                  : toggleSubject(SUBJECTS.find((subject) => subject === key) ?? 'people')
              }
              here={here}
            />
          </div>
        </div>
      </div>

      <div className={styles.body} id="papers" ref={list}>
        {active.length === 0 && topics}
        {active.length > 0 && (
          <ul className={styles.active} aria-label="Filters in use">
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

        {visible.length === 0 && (
          <div className={styles.empty}>
            <h2>A gap</h2>
            <p>
              Perhaps nobody has studied it, or we have not added the study yet.
              {filters.who === 'people' && ' Many terpenes have never been tested in people.'} Remove a filter to widen
              the search.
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
                  {group.subject && <SubjectMark subject={group.subject} size={40} />}
                  {group.result && <ResultMark result={group.result} size={34} />}
                  {group.heading}
                  <span>{group.entries.length}</span>
                </h2>
                {group.subject && <p>{SUBJECT_NOTE[group.subject]}</p>}
                {group.result && <p>{RESULT_NOTE[group.result]}</p>}
              </header>
              <ul>
                {group.entries.map((entry, index) => (
                  <li
                    key={entry.id}
                    id={entry.id}
                    data-paper
                    data-morph="field"
                    hidden={folded && index >= FIRST}
                    data-result={entry.result}
                  >
                    <span className={styles.shape}>
                      <ResultMark result={entry.result} size={56} />
                    </span>
                    <p className={styles.meta}>
                      <strong>{RESULT_LABEL[entry.result]}</strong>{' '}
                      <span>
                        {typeLabel(entry.level)}
                        {entry.tags.includes('entourage') && `, ${TAG_LABEL.entourage.toLowerCase()}`}
                      </span>
                    </p>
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
    </div>
  )
}
