'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { type CSSProperties, type KeyboardEvent, type PointerEvent, useId, useMemo, useRef, useState } from 'react'
import { type LibraryEntry, type Sort, SUBJECT_LABEL, SUBJECTS } from '@/lib/paperFilters'
import { isFaint, type PaperResult, RESULT_LABEL, RESULTS, verdictLabel } from '@/lib/paperResult'
import { type Arrangement, arrangeBlooms, arrangeYears, FIELD, nextSpot, spotAt } from './bloom'
import styles from './EvidenceField.module.scss'
import ResultMark, { FAINT_SHAPE, RESULT_SHAPE } from './ResultMark'
import SubjectMark from './SubjectMark'

interface Props {
  entries: LibraryEntry[]
  matching: ReadonlySet<string>
  /** Decides the question the marks answer: who was studied, what was found, or when. */
  sort: Sort
  /** The heap that is filtered for, if any. */
  active: string[]
  onPick: (heap: string) => void
  /** The paper the reader has reached in the list. */
  here: string | null
}

type Question = 'who' | 'found' | 'when'
const questionOf = (sort: Sort): Question =>
  sort === 'found' ? 'found' : sort === 'newest' || sort === 'oldest' ? 'when' : 'who'

/** Papers were rare before this, so the earlier ones share a heap. */
const FIRST_YEAR = 2010

const at = ([x, y]: [number, number], scale: number) => ({ transform: `translate(${x}px, ${y}px) scale(${scale})` })

/**
 * Every paper as one mark. The marks walk to new places when the question changes: who was studied, what was found,
 * when it was published. Papers that do not match the filters shrink to specks, so a search is seen against the whole.
 * One stop for the keyboard: arrows move from mark to mark, Enter opens the paper. A tap shows the paper first.
 */
export default function EvidenceField({ entries, matching, sort, active, onPick, here }: Props) {
  const router = useRouter()
  const id = useId()
  const field = useRef<SVGSVGElement>(null)
  const touch = useRef(false)
  const [picked, setPicked] = useState<{ id: string; tap: boolean } | null>(null)
  const question = questionOf(sort)

  const layout: Arrangement = useMemo(() => {
    // Safety and "no effect" sit in the middle of a bloom, where nobody can miss them.
    const byResult = [...entries].sort((a, b) => RESULTS.indexOf(a.result) - RESULTS.indexOf(b.result))
    if (question === 'when') {
      return arrangeYears(byResult, FIRST_YEAR, Math.max(...entries.map(({ year }) => year ?? 0)))
    }
    // Matches take the middle, the rest drift to the rim.
    const inside = byResult.sort((a, b) => Number(matching.has(b.id)) - Number(matching.has(a.id)))
    const heaps = question === 'who' ? SUBJECTS : RESULTS
    return arrangeBlooms(
      heaps.map((key) => ({
        key,
        ids: inside.filter((entry) => (question === 'who' ? entry.subject : entry.result) === key).map((entry) => entry.id),
      })),
    )
  }, [entries, matching, question])

  /** Only matching marks can be reached. */
  const reachable = useMemo(() => new Map([...layout.spots].filter(([key]) => matching.has(key))), [layout, matching])
  const shown = picked && reachable.has(picked.id) ? entries.find((entry) => entry.id === picked.id) : undefined
  const spot = shown && layout.spots.get(shown.id)
  const reading = here && matching.has(here) ? layout.spots.get(here) : undefined

  const near = (event: { clientX: number; clientY: number }) => {
    const box = field.current?.getBoundingClientRect()
    if (!box) return null
    return spotAt(
      reachable,
      ((event.clientX - box.left) / box.width) * FIELD.width,
      ((event.clientY - box.top) / box.height) * FIELD.height,
    )
  }
  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    const next = near(event)
    if (next !== (picked?.id ?? null)) setPicked(next ? { id: next, tap: false } : null)
  }
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') return setPicked(null)
    if ((event.key === 'Enter' || event.key === ' ') && shown) {
      event.preventDefault()
      return router.push(`/research/${shown.id}`)
    }
    if (!event.key.startsWith('Arrow')) return
    event.preventDefault()
    const first = [...reachable.keys()][0]
    const next = shown ? nextSpot(reachable, shown.id, event.key) : first
    if (next) setPicked({ id: next, tap: true })
  }

  const count = (key: string) =>
    entries.filter((entry) => matching.has(entry.id) && (question === 'who' ? entry.subject : entry.result) === key).length

  return (
    <div className={styles.box}>
      <div className={styles.field} style={{ '--w': FIELD.width, '--h': FIELD.height } as CSSProperties} data-question={question}>
        <svg
          ref={field}
          viewBox={`0 0 ${FIELD.width} ${FIELD.height}`}
          fill="currentColor"
          role="listbox"
          tabIndex={0}
          aria-label="Every paper as one mark. Move with the arrow keys, open with Enter."
          aria-activedescendant={shown ? `${id}-${shown.id}` : undefined}
          data-tap={shown ? true : undefined}
          onPointerDown={(event) => {
            touch.current = event.pointerType !== 'mouse'
          }}
          onPointerMove={onPointerMove}
          onPointerLeave={(event) => event.pointerType === 'mouse' && setPicked(null)}
          onClick={(event) => {
            const next = near(event)
            if (next && !touch.current) router.push(`/research/${next}`)
            else setPicked(next ? { id: next, tap: true } : null)
          }}
          onFocus={(event) => {
            if (event.currentTarget.matches(':focus-visible') && !shown) setPicked({ id: [...reachable.keys()][0] ?? '', tap: true })
          }}
          onBlur={() => setPicked(null)}
          onKeyDown={onKeyDown}
        >
          {entries.map((entry, index) => {
            const on = matching.has(entry.id)
            return (
              <g
                key={entry.id}
                id={`${id}-${entry.id}`}
                role="option"
                aria-selected={shown?.id === entry.id}
                aria-hidden={!on || undefined}
                aria-label={`${entry.title}${entry.year ? `, ${entry.year}` : ''}. ${RESULT_LABEL[entry.result]}.`}
                className={styles.mark}
                data-off={!on || undefined}
                data-result={entry.result}
                data-given={entry.substance}
                style={{
                  ...at(layout.spots.get(entry.id) ?? [0, 0], layout.scale * (on ? 1 : 0.28)),
                  transitionDelay: `${(index * 7) % 260}ms`,
                }}
              >
                {(isFaint(entry) ? FAINT_SHAPE : RESULT_SHAPE)[entry.result]}
              </g>
            )
          })}
          {reading && <circle className={styles.here} r="0.72" style={at(reading, layout.scale)} />}
          {spot && <circle className={styles.ring} r="0.72" style={at(spot, layout.scale)} />}
        </svg>

        {question === 'when' ? (
          <ul className={styles.years} aria-hidden="true">
            {layout.labels
              .filter(({ key }, index, all) => key === 'early' || index === all.length - 1 || (Number(key) % 5 === 0 && index < all.length - 3))
              .map(({ key, x, y }) => (
                <li key={key} style={place(x, y)}>
                  {key === 'early' ? 'Earlier' : key}
                </li>
              ))}
          </ul>
        ) : (
          <ul className={styles.names}>
            {layout.labels.map(({ key, x, y }) => (
              <li key={key} style={place(x, y)}>
                <button type="button" aria-pressed={active.includes(key)} data-none={count(key) === 0 || undefined} onClick={() => onPick(key)}>
                  <b>{count(key)}</b>
                  <span>
                    {question === 'who' ? (
                      <SubjectMark subject={key as (typeof SUBJECTS)[number]} size={16} />
                    ) : (
                      <ResultMark result={key as PaperResult} size={14} />
                    )}
                    {question === 'who' ? SUBJECT_LABEL[key as (typeof SUBJECTS)[number]] : SHORT[key as PaperResult]}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {shown && spot && (
          <div
            className={styles.card}
            data-tap={picked?.tap || undefined}
            data-below={spot[1] < FIELD.height * 0.5 || undefined}
            // Shifted by its own share of the width, so the card never leaves the field.
            style={{ ...place(spot[0], spot[1]), '--shift': `${(-spot[0] / FIELD.width) * 100}%` } as CSSProperties}
          >
            <p>
              <ResultMark result={shown.result} faint={isFaint(shown)} size={14} /> {verdictLabel(shown)}
              {shown.year && `, ${shown.year}`}
            </p>
            <p>{shown.line}</p>
            {picked?.tap && (
              // The pointer is down on the chart when the card appears, so the press must not blur it first.
              <Link href={`/research/${shown.id}`} tabIndex={-1} onPointerDown={(event) => event.preventDefault()}>
                Open this paper
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

const SHORT: Record<PaperResult, string> = {
  safety: 'Safety',
  null: 'No clear effect',
  mixed: 'Mixed',
  effect: 'An effect',
  measured: 'Measured',
}

const place = (x: number, y: number): CSSProperties => ({
  left: `${(x / FIELD.width) * 100}%`,
  top: `${(y / FIELD.height) * 100}%`,
})
