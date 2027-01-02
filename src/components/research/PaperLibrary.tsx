'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Fragment, type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import {
  filtersToQuery,
  groupByQuestion,
  groupEntries,
  type EntryGroup,
  type LibraryEntry,
  matchesFilters,
  NO_FILTERS,
  type PaperFilters,
  parseFilters,
  type Question,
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
import { gapIn } from '@/lib/gaps'
import { isFaint, type PaperResult, RESULT_LABEL, resultLabel, RESULTS, verdictLabel } from '@/lib/paperResult'
import { resultSentence } from '@/lib/paperSentence'
import { namesIn, readSearch } from '@/lib/paperSearch'
import { type Substance, SUBSTANCE_LABEL, SUBSTANCE_SHORT, SUBSTANCES } from '@/lib/paperSubstance'
import { bloomRadius, seedAt } from './bloom'
import EvidenceField from './EvidenceField'
import ResultMark, { FAINT_SHAPE, RESULT_SHAPE } from './ResultMark'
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
  /** What the papers are filed under until a filter is set. */
  questions: Question[]
}

/** A filtered list this short opens all its groups at once. */
const SHORT_LIST = 40

const ORDERS: { sort: Sort; also?: Sort; label: string; rest?: string }[] = [
  { sort: 'evidence', also: 'question', label: 'Who', rest: ' was studied' },
  { sort: 'found', label: 'What', rest: ' was found' },
  { sort: 'newest', also: 'oldest', label: 'When' },
]

const KEY_LABEL: Record<PaperResult, string> = {
  safety: 'Safety',
  null: 'No clear effect',
  mixed: 'Mixed',
  effect: 'An effect',
  measured: 'Measured',
}

const RESULT_NOTE: Record<PaperResult, string> = {
  safety: 'Harm, or a sign of it. These count as much as any good news.',
  null: 'Someone looked for an effect and did not clearly see one. Small studies can miss it.',
  mixed: 'Better on one measure and not on another, or studies that disagree.',
  effect: 'Something changed. In a dish or a mouse, that is not a benefit for people.',
  measured: 'These describe plants, products, smells or uptake. They test no effect.',
}

/** The papers of a group as a small flower head, one seed each. Violet: a terpene alone. */
function Bloom({ entries }: { entries: LibraryEntry[] }) {
  const size = bloomRadius(entries.length)
  return (
    <svg
      viewBox={`${-size} ${-size} ${size * 2} ${size * 2}`}
      style={{ width: `${Math.min(size * 0.55, 2.3)}em` }}
      aria-hidden="true"
      fill="currentColor"
    >
      {entries.map((entry, index) => (
        <g key={entry.id} data-result={entry.result} data-given={entry.substance} transform={`translate(${seedAt(index).join(' ')})`}>
          {(isFaint(entry) ? FAINT_SHAPE : RESULT_SHAPE)[entry.result]}
        </g>
      ))}
    </svg>
  )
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

const areaId = (area: string) => area.toLowerCase().replaceAll(' ', '-')

export default function PaperLibrary({ entries, types, terpenes, children, questions }: Props) {
  const router = useRouter()
  const [query, setQuery] = useUrlQuery()
  const [open, setOpen] = useState(false)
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
      window.scrollTo({ top: window.matchMedia('(min-width: 68rem)').matches ? 0 : papers.offsetTop - 90, behavior: 'instant' })
    }
  }
  const toggleSubject = (who: Subject) => update({ who: filters.who === who ? '' : who })
  const toggleGiven = (given: Substance) => update({ given: filters.given === given ? '' : given })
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
      subjects: withCount(
        SUBJECTS.map((id) => ({ id, label: SUBJECT_LABEL[id] })),
        (entry, id) => entry.subject === id,
      ),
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

  const names = useMemo(() => namesIn(entries), [entries])
  const search = useMemo(() => readSearch(filters.q, questions, names), [filters.q, questions, names])
  const visible = useMemo(
    () => entries.filter((entry) => matchesFilters(entry, { ...filters, q: '' }) && search.matches(entry)),
    [entries, filters, search],
  )
  const matching = useMemo(() => new Set(visible.map(({ id }) => id)), [visible])
  // The chart shows where in the library the reader is.
  const gap = useMemo(() => gapIn(filters.q), [filters.q])
  const here = useCrossing(list, 'li[data-paper]', query, 30)

  const typeLabel = (id: string) => types.find((type) => type.id === id)?.label ?? id
  const terpeneLabel = (id: string) => terpenes.find((terpene) => terpene.id === id)?.label ?? id.replace(/-/g, ' ')
  const sentence = resultSentence(
    visible,
    filters,
    terpeneLabel,
    search.asked.map(({ heading }) => heading.toLowerCase()),
    search.named,
  )

  const active: { key: string; label: string; clear: Partial<PaperFilters> }[] = [
    ...(filters.q.trim() ? [{ key: 'q', label: `“${filters.q.trim()}”`, clear: { q: '' } }] : []),
    ...(filters.who ? [{ key: 'who', label: SUBJECT_LABEL[filters.who], clear: { who: '' as const } }] : []),
    ...(filters.given ? [{ key: 'given', label: SUBSTANCE_LABEL[filters.given], clear: { given: '' as const } }] : []),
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
  const sorted = sortEntries(visible, filters.sort)
  // Someone who asked about one thing should not meet a review of everything first.
  if (search.asked.length > 0 && filters.sort === 'question') {
    const broad = (entry: LibraryEntry) => Number((entry.outcomes?.length ?? 0) > 3)
    sorted.sort((a, b) => SUBJECTS.indexOf(a.subject) - SUBJECTS.indexOf(b.subject) || broad(a) - broad(b))
  }
  const byQuestion = filters.sort === 'question' && active.length === 0
  const groups: (EntryGroup & { area?: string; href?: string })[] = byQuestion ? groupByQuestion(sorted, questions) : groupEntries(sorted, filters.sort)
  const allOpen = active.length > 0 && visible.length <= SHORT_LIST
  const areas = [...new Set(groups.flatMap(({ area }) => area ?? []))]
  const Name = byQuestion ? 'h3' : 'h2'
  const inPanel = active.filter(({ key }) => key !== 'q').length

  return (
    <div className={styles.library} data-filtered={active.length > 0 || undefined}>
      <div className={styles.desk}>
        <header className={styles.intro}>
          <h1 data-length={sentence.length < 32 ? 'short' : sentence.length < 56 ? 'medium' : 'long'}>
            <span>{/^\d+/.test(sentence) && <mark>{parseInt(sentence, 10)}</mark>}{sentence.replace(/^\d+/, '')}</span>
          </h1>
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
              placeholder="Sleep, pain or rats"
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
            {open ? 'Close' : 'Filters'}
            {!open && inPanel > 0 && ` (${inPanel})`}
          </button>
          <div className={styles.panel} id="paper-filters" data-open={open || undefined}>
            <fieldset>
              <legend>What was tested</legend>
              {SUBSTANCES.map((given) => (
                <label key={given} title={SUBSTANCE_LABEL[given]}>
                  <input type="checkbox" name="given" value={given} checked={filters.given === given} onChange={() => toggleGiven(given)} />
                  <i data-given={given} aria-hidden="true" />
                  {SUBSTANCE_SHORT[given]}
                </label>
              ))}
            </fieldset>
            <fieldset>
              <legend>What was found</legend>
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
            <Select
              label="Who was studied"
              name="who"
              value={filters.who}
              any="Anyone or anything"
              options={options.subjects}
              onChange={(who) => update({ who: SUBJECTS.find((subject) => subject === who) ?? '' })}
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

          <noscript>
            <button type="submit">Apply filters</button>
          </noscript>
        </form>

        <div className={styles.chart}>
          <fieldset className={styles.questions}>
            <legend className={styles.spoken}>Sort the papers by</legend>
            {ORDERS.map(({ sort, also, label, rest }) => (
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
          {filters.sort !== 'found' && (
            <ul className={styles.key}>
              {RESULTS.map((result) => (
                <li key={result} data-result={result}>
                  <ResultMark result={result} size={13} />
                  {KEY_LABEL[result]}
                </li>
              ))}
              <li data-given="terpene">
                <ResultMark result="effect" size={13} />
                No cannabis
              </li>
            </ul>
          )}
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

        {gap && (
          <section className={styles.asked} data-first>
            <h2>{gap.text}</h2>
            {gap.instead && !gap.instead.href.startsWith('/research#') && !search.asked.some(({ href }) => href === gap.instead?.href) && (
              <p>
                The closest we have: <Link href={gap.instead.href}>{gap.instead.title}</Link>
              </p>
            )}
          </section>
        )}

        {search.asked.map(({ key, heading, href, answer }, index) => {
          const title = `What do we know about cannabis and ${heading.toLowerCase()}?`
          return (
            <section key={key} className={styles.asked} data-first={index === 0 || undefined}>
              <h2>{href ? <Link href={href}>{title}</Link> : title}</h2>
              {index === 0 && answer && <p>{answer} The page names the papers behind this.</p>}
            </section>
          )
        })}

        {visible.length === 0 && (
          <div className={styles.empty}>
            <h2>Nothing here yet</h2>
            <p>
              {filters.q.trim() ? 'Our library has no paper that matches these words.' : 'Our library has no paper that fits these filters.'} It
              is small and was not put together by a systematic search, so a study may well exist.
            </p>
            <p>
              {active.length > 1 ? 'Remove a filter, or try' : 'Try'} a shorter word such as “sleep” or “limonene”.{' '}
              <Link href="/methodology#selection">How papers get into our library</Link>
            </p>
          </div>
        )}

        <div id="topics" className={styles.groups}>
          {visible.length > 0 && (
            <p className={styles.legend}>
              {byQuestion && 'What do we know about cannabis and sleep, pain or driving? Open a question to see its papers. '}
              Each mark is one paper. <i data-given="terpene" aria-hidden="true" /> Violet ones tested a terpene, plant oil or mixture without cannabis.
            </p>
          )}
          {areas.length > 0 && (
            <nav className={styles.areas} aria-label="Areas of research">
              {areas.map((area) => (
                <a key={area} href={`#${areaId(area)}`}>
                  {area}
                </a>
              ))}
            </nav>
          )}
          {groups.map((group, index) => (
            <Fragment key={`${group.key} ${query}`}>
              {group.area && group.area !== groups[index - 1]?.area && (
                <h2 className={styles.area} id={areaId(group.area)}>
                  {group.area}
                </h2>
              )}
              <details className={styles.group} open={allOpen || (!byQuestion && index === 0)}>
                <summary>
                  <Name>{group.heading}</Name>
                  <Bloom entries={group.entries} />
                  <span className={styles.count}>
                    {group.entries.length}
                    <span className={styles.spoken}> {group.entries.length === 1 ? 'paper' : 'papers'}</span>
                  </span>
                </summary>
                {group.subject && <p>{SUBJECT_NOTE[group.subject]}</p>}
                {group.result && <p>{RESULT_NOTE[group.result]}</p>}
                {group.href && (
                  <Link className={styles.answer} href={group.href}>
                    Read what we know about {group.heading.toLowerCase()}
                  </Link>
                )}
                <ul>
                  {group.entries.map((entry) => (
                    <li key={entry.id} data-paper={entry.id} data-result={entry.result} data-given={entry.substance}>
                      <details>
                        <summary>
                          <span className={styles.shape}>
                            <ResultMark result={entry.result} faint={isFaint(entry)} size={24} />
                            <span className={styles.spoken}>{resultLabel(entry)}. </span>
                          </span>
                          <span className={styles.line}>{entry.line}</span>
                          <span className={styles.year}>{entry.year}</span>
                        </summary>
                        <div className={styles.full}>
                          <p className={styles.meta}>
                            <strong>{verdictLabel(entry)}</strong>{' '}
                            <span>
                              {typeLabel(entry.level)}. {SUBSTANCE_LABEL[entry.substance]}
                              {entry.tags.includes('entourage') && `. ${TAG_LABEL.entourage}`}.
                            </span>
                          </p>
                          {entry.line !== entry.finding && <p>{entry.finding}</p>}
                          {entry.interests && (
                            <p>
                              <strong>Who has a stake:</strong> {entry.interests}
                            </p>
                          )}
                          {entry.limitations && (
                            <p>
                              <strong>Keep in mind:</strong> {entry.limitations}
                            </p>
                          )}
                          <h3>
                            <Link href={`/research/${entry.id}`}>{entry.title}</Link>{' '}
                            <span>{[entry.journal, entry.year].filter(Boolean).join(', ')}</span>
                          </h3>
                        </div>
                      </details>
                    </li>
                  ))}
                </ul>
              </details>
            </Fragment>
          ))}
        </div>
      </div>
    </div>
  )
}
