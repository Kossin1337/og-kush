'use client'

import { motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition, type CSSProperties, type ReactNode } from 'react'
import type { CompareModel, ComparePair, CompareStatus } from '@/app/compare/model'
import { amountFormat, percentText } from '@/lib/strainTerpenes'
import { terpeneColor } from '@/lib/terpeneColors'
import TerpeneStage from '../TerpeneStage'
import styles from './CompareView.module.scss'

interface Option {
  id: string
  name: string
}
type Scale = 'share' | 'amount'

const MAX = 3
const EASE = [0.2, 0.8, 0.2, 1] as const
const SLOT = ['First strain', 'Second strain', 'Third strain']
const ORDINAL = ['1st', '2nd', '3rd']

const ordinal = (place: number) => ORDINAL[place - 1] ?? `${place}th`

const NO_VALUE: Record<Exclude<CompareStatus['kind'], 'amount' | 'ranked'>, string> = {
  trace: 'too little to count',
  absent: 'not found',
  unknown: 'no data',
  'see-forms': 'see alpha and beta',
  'form-unknown': 'pinene, form not stated',
}

const NO_SCORE = {
  'not-measured': 'A score needs measured amounts for both. A ranking alone fits very different profiles.',
  'different-basis':
    'The numbers are of different kinds. Amounts in flower, detector signal and pressed extracts cannot be scored against each other.',
  'too-little-in-common':
    'The two labs tested for different terpenes, and what they share covers too little of a profile.',
}

/** One line per scored pair, and one line per reason for the pairs that cannot be scored. */
function PairSummary({ pairs }: { pairs: ComparePair[] }) {
  const unscored = new Map<keyof typeof NO_SCORE, string[]>()
  for (const { names, result } of pairs) {
    if (result.score !== null) continue
    unscored.set(result.reason, [...(unscored.get(result.reason) ?? []), names.join(' and ')])
  }
  return (
    <ul className={styles.pairs} aria-live="polite">
      {pairs.map(
        ({ names, result, widest }) =>
          result.score !== null && (
            <li key={names.join()}>
              <strong>
                {names.join(' and ')}: {percentText(result.score)} of the profile overlaps.
              </strong>{' '}
              {widest &&
                `The widest gap is ${widest.name.toLowerCase()}, ${percentText(widest.shares[0])} against ${percentText(widest.shares[1])}.`}
            </li>
          ),
      )}
      {[...unscored].map(([reason, names]) => (
        <li key={reason}>
          <strong>{names.join('; ')}: no score.</strong> {NO_SCORE[reason]}
        </li>
      ))}
    </ul>
  )
}

export default function CompareView({
  model,
  options,
  factRows,
  children,
}: {
  model: CompareModel
  options: Option[]
  factRows: string[]
  /** Shown when there is nothing to compare yet. */
  children?: ReactNode
}) {
  const { columns, rows, pairs } = model
  const router = useRouter()
  const reduceMotion = useReducedMotion()
  const [pending, startTransition] = useTransition()
  const [wanted, setWanted] = useState<Scale>('share')

  const ids = columns.map(({ id }) => id)
  const slots = Math.max(2, columns.length)

  const choose = (slot: number, id: string) => {
    const next = [...ids]
    if (id) next[slot] = id
    else next.splice(slot, 1)
    const query = [...new Set(next.filter(Boolean))].map((value, index) => `${'abc'[index]}=${value}`).join('&')
    startTransition(() => router.push(query ? `/compare?${query}` : '/compare', { scroll: false }))
  }

  const picker = (slot: number, empty: string) => (
    <label className={styles.picker}>
      <span>{SLOT[slot]}</span>
      <select value={ids[slot] ?? ''} onChange={(event) => choose(slot, event.target.value)}>
        <option value="">{ids[slot] ? 'Remove' : empty}</option>
        {options.map(({ id, name }) => (
          <option key={id} value={id} disabled={ids.includes(id) && ids[slot] !== id}>
            {name}
          </option>
        ))}
      </select>
    </label>
  )

  // Amounts share one axis only when every lab used the same unit.
  const units = [...new Set(columns.flatMap(({ unit }) => unit ?? []))]
  const canUseAmounts = units.length === 1
  const scale: Scale = canUseAmounts ? wanted : 'share'
  const amounts = rows.flatMap(({ cells }) => cells.flatMap((cell) => (cell.kind === 'amount' ? [cell.reading] : [])))
  const format = amountFormat(amounts)
  const top = Math.max(0, ...amounts.map(({ share, value, sd }) => (scale === 'share' ? share : value + (sd ?? 0))))
  const lengthOf = (cell: CompareStatus | undefined) =>
    cell?.kind === 'amount' ? ((scale === 'share' ? cell.reading.share : cell.reading.value) / top) * 100 : null
  const measured = columns.filter(({ kind }) => kind === 'measured').length
  // The mark only crosses columns whose numbers are of the same kind as the first strain's.
  const sameBasis = (column: number) => columns[0]?.basis != null && columns[column]?.basis === columns[0].basis
  const showsReference = columns.some((_, column) => column > 0 && sameBasis(column))

  const renderCell = (cell: CompareStatus, column: number, terpene: string, reference: number | null) => {
    if (cell.kind === 'ranked') {
      return (
        <span className={styles.ranked}>
          <i style={{ borderColor: terpeneColor(terpene) }} />
          {ordinal(cell.place)} in the ranking
        </span>
      )
    }
    if (cell.kind !== 'amount') {
      const text =
        cell.kind === 'unknown' && columns[column]?.kind !== 'measured' ? 'not in the ranking' : NO_VALUE[cell.kind]
      return <span className={styles.missing}>{text}</span>
    }
    const { share, value, sd } = cell.reading
    return (
      <span className={styles.amount}>
        <span className={styles.track} aria-hidden="true">
          <motion.span
            className={styles.bar}
            style={{ background: terpeneColor(terpene) }}
            initial={false}
            animate={{ width: `${lengthOf(cell) ?? 0}%` }}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.5, ease: EASE }}
          />
          {scale === 'amount' && sd !== null && (
            <i
              className={styles.spread}
              style={{
                left: `${(Math.max(0, value - sd) / top) * 100}%`,
                right: `${100 - ((value + sd) / top) * 100}%`,
              }}
            />
          )}
          {column > 0 && sameBasis(column) && reference !== null && (
            <i className={styles.reference} style={{ left: `${reference}%` }} />
          )}
        </span>
        <span>
          {scale === 'share' ? percentText(share) : format(value)}
          {scale === 'amount' && sd !== null && <small> ± {format(sd)}</small>}
        </span>
      </span>
    )
  }

  return (
    <div
      className={styles.page}
      style={{ '--columns': slots } as CSSProperties}
      data-pending={pending ? '' : undefined}
    >
      <header className={styles.intro}>
        <h1>Compare strains</h1>
        <div className={styles.stage} data-count={slots}>
          <div className={styles.aside}>
            {columns.length < MAX && columns.length > 1 ? (
              picker(2, 'Add a strain')
            ) : (
              <p>Solid petals are measured shares. Open rings are an order without amounts.</p>
            )}
          </div>
          {Array.from({ length: slots }, (_, slot) => {
            const column = columns[slot]
            return (
              <div key={slot} className={styles.slot}>
                {picker(slot, 'Choose a strain')}
                {column?.weights ? (
                  <TerpeneStage key={column.id} className={styles.form} seed={column.id} {...column.weights} />
                ) : (
                  <p className={styles.blank}>{column ? 'No sourced terpene data yet' : 'Its form appears here'}</p>
                )}
              </div>
            )
          })}
        </div>
      </header>

      {children && <div className={styles.children}>{children}</div>}

      {columns.length > 0 && (
        <section className={styles.body}>
          {pairs.length > 0 && <PairSummary pairs={pairs} />}

          {measured > 0 && (
            <fieldset className={styles.scale}>
              <legend>Bars show</legend>
              {(['share', 'amount'] as const).map((value) => (
                <label key={value}>
                  <input
                    type="radio"
                    name="scale"
                    checked={scale === value}
                    disabled={value === 'amount' && !canUseAmounts}
                    onChange={() => setWanted(value)}
                  />
                  <span>
                    {value === 'share' ? 'share of all terpenes' : `amount${canUseAmounts ? ` in ${units[0]}` : ''}`}
                  </span>
                </label>
              ))}
              {!canUseAmounts && (
                <p>The labs used different units ({units.join(', ')}), so only shares can be compared.</p>
              )}
            </fieldset>
          )}

          <table className={styles.table} role="table">
            <caption>
              Terpenes, largest first.
              {showsReference && ` The upright mark repeats the value of ${columns[0]?.name}.`}
              {scale === 'amount' && ' The thin line is the spread each source reports.'}
            </caption>
            <thead role="rowgroup">
              <tr role="row">
                <th scope="col" role="columnheader">
                  Terpene
                </th>
                {columns.map(({ id, name, kind }) => (
                  <th key={id} scope="col" role="columnheader">
                    <Link href={`/strains/${id}`}>{name}</Link>
                    <small>{kind === 'measured' ? 'measured' : kind === 'ranking' ? 'order only' : 'no data'}</small>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody role="rowgroup">
              {rows.map(({ id, name, hasPage, cells }) => {
                const reference = showsReference
                  ? (lengthOf(cells[0]) ?? (cells[0]?.kind === 'absent' ? 0 : null))
                  : null
                return (
                  <motion.tr
                    key={id}
                    role="row"
                    layout={reduceMotion ? false : 'position'}
                    transition={{ duration: 0.5, ease: EASE }}
                  >
                    <th scope="row" role="rowheader">
                      {hasPage ? <Link href={`/terpenes/${id}`}>{name}</Link> : name}
                    </th>
                    {cells.map((cell, column) => (
                      <td key={ids[column]} role="cell">
                        {renderCell(cell, column, id, reference)}
                      </td>
                    ))}
                  </motion.tr>
                )
              })}
            </tbody>
            <tbody role="rowgroup" className={styles.facts}>
              <tr role="row" className={styles.divider}>
                <th role="rowheader" scope="rowgroup" colSpan={columns.length + 1}>
                  Data quality and background
                </th>
              </tr>
              {factRows.map((fact) => (
                <tr key={fact} role="row">
                  <th scope="row" role="rowheader">
                    {fact}
                  </th>
                  {columns.map(({ id, facts }) => (
                    <td key={id} role="cell">
                      {facts[fact]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          <p className={styles.note}>
            This compares chemistry, not effects, and it describes samples sold under each name. Another grower&rsquo;s
            product can differ. Shop labels <Link href="/strains#shop-labels">do not predict chemistry</Link>.
          </p>
        </section>
      )}
    </div>
  )
}
