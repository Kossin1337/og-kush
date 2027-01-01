'use client'

import { motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useSyncExternalStore, useTransition, type CSSProperties, type ReactNode } from 'react'
import type { CompareColumn, CompareModel, ComparePair, CompareStatus } from '@/app/compare/model'
import type { Segment } from '@/lib/strainFilters'
import { amountFormat, percentText, UNKNOWN_PINENE } from '@/lib/strainTerpenes'
import { terpeneColor } from '@/lib/terpeneColors'
import { byScore, type StrainChoice } from '@/lib/strainChoices'
import StrainField from '../StrainField'
import TerpeneBar from '../TerpeneBar'
import CompareStage from './petals/CompareStage'
import EvidenceChips from './EvidenceChips'
import { pickStore } from './picks'
import { useKeptFocus } from './useKeptFocus'
import { type Light, lightOf, litStage } from './light'
import styles from './CompareView.module.scss'

/** Which strains can get a score: those with measured amounts, and those that score with each strain already chosen. */
export interface PartnerScores {
  measured: string[]
  with: Record<string, string[]>
}
type Scale = 'share' | 'amount'

const MAX = 3
const EASE = [0.2, 0.8, 0.2, 1] as const
const SLOT = ['First strain', 'Second strain', 'Third strain']
const ORDINAL = ['1st', '2nd', '3rd']

const hrefOf = (ids: string[]) => `/compare?${ids.map((id, index) => `${'abc'[index]}=${id}`).join('&')}`

/** An empty seat waits in the site's own light. */
const LIME: Light = { glow: '#c4ff78', shade: '#32cd32' }

const ordinal = (place: number) => ORDINAL[place - 1] ?? `${place}th`

const NO_VALUE: Record<Exclude<CompareStatus['kind'], 'amount' | 'ranked'>, string> = {
  trace: 'too little to count',
  absent: 'not found',
  unknown: 'no data',
  'see-forms': 'see alpha and beta',
  'form-unknown': UNKNOWN_PINENE.toLowerCase(),
}

const NO_SCORE = {
  'not-measured': 'It needs measured amounts for both. A ranking alone fits very different profiles.',
  'different-basis':
    'The numbers are of different kinds. Amounts in flower, detector signal and pressed extracts cannot be scored against each other.',
  'too-little-in-common':
    'The two labs tested for different terpenes, and what they share covers too little of a profile.',
}

/** What a profile looks like as one bar. Every bar lists the terpenes in the same order, so they can be read together. */
const segmentsOf = (rows: CompareModel['rows'], column: number): Segment[] => {
  const listed = rows.flatMap(({ id, name, cells }): (Segment & { place: number })[] => {
    const cell = cells[column]
    if (cell?.kind === 'amount') return [{ id, name, share: cell.reading.share, place: 0 }]
    return cell?.kind === 'ranked' ? [{ id, name, share: null, place: cell.place }] : []
  })
  return listed.sort((a, b) => a.place - b.place)
}

/** The profiles of each pair above each other, their overlap as a number, and why some pairs have no number. */
function Pairs({
  pairs,
  columns,
  rows,
  scored,
}: {
  pairs: ComparePair[]
  columns: CompareColumn[]
  rows: CompareModel['rows']
  /** The number already stands on the stage. */
  scored: boolean
}) {
  const shown = rows.filter(({ cells }) => cells.some(({ kind }) => kind === 'amount' || kind === 'ranked'))
  return (
    <div className={styles.profiles}>
      <h2>Side by side</h2>
      <ul className={styles.pairs} aria-live="polite" data-count={pairs.length} data-scored={scored ? '' : undefined}>
        {pairs.map(({ names, finding, result, widest }) => (
          <li key={names.join()}>
            {pairs.length > 1 && (
              <div className={styles.found}>
                <h3>{names.join(' and ')}</h3>
                {finding && <p>{finding.headline}</p>}
                {result.score !== null && (
                  <p>
                    <strong>{percentText(result.score)}</strong> of the two profiles is the same.
                  </p>
                )}
              </div>
            )}
            <div>
              {names.map((name) => {
                const column = columns.findIndex((entry) => entry.name === name)
                return (
                  <div key={name} className={styles.profile}>
                    <span>{name}</span>
                    <TerpeneBar segments={segmentsOf(rows, column)} />
                  </div>
                )
              })}
              <p>
                {result.score === null
                  ? `There is no overlap score. ${NO_SCORE[result.reason]}`
                  : widest &&
                    `The widest gap is ${widest.name.toLowerCase()}, ${percentText(widest.shares[0])} against ${percentText(widest.shares[1])}.`}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <ul className={styles.key} aria-label="Colours in the bars">
        {shown.map(({ id, name }) => (
          <li key={id}>
            <i style={{ background: terpeneColor(id) }} /> {name}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function CompareView({
  model,
  options,
  scores,
  factRows,
  example = false,
  children,
}: {
  model: CompareModel
  options: StrainChoice[]
  scores: PartnerScores
  factRows: string[]
  /** Nobody chose these strains yet. The pair shows what the page does and gives way to any choice. */
  example?: boolean
  /** Messages and pairs to try. */
  children?: ReactNode
}) {
  const { columns, rows, pairs, finding, lead } = model
  const router = useRouter()
  const reduceMotion = useReducedMotion()
  const [pending, startTransition] = useTransition()
  const [wanted, setWanted] = useState<Scale>('share')

  const page = useRef<HTMLDivElement>(null)
  // A strain came or went: on in the same field.
  useKeptFocus(page, ({ field }, root) => {
    const fields = [...root.querySelectorAll<HTMLElement>('[data-field]')]
    const same = fields.find((one) => one.querySelector('label')?.textContent === field)
    return (same ?? fields[0])?.querySelector<HTMLElement>('input[role=combobox]')
  })

  const ids = columns.map(({ id }) => id)
  // Somebody who already picked strains in the list wants to see those, not our example.
  const kept = useSyncExternalStore(pickStore.subscribe, pickStore.read, pickStore.readOnServer)
  const picks = example && !pending ? kept.filter((id) => options.some((option) => option.id === id)) : []
  const own = picks.length > 0 ? hrefOf(picks) : null
  useEffect(() => {
    if (own) router.replace(own, { scroll: false })
  }, [own, router])
  // Two measured strains are put together on the stage, which also says how much they overlap.
  const joined = pairs.length === 1 && pairs[0]!.result.score !== null ? pairs[0] : undefined
  const slots = Math.max(2, columns.length)

  // Each half is lit in the leading terpene of its strain.
  const lights = Array.from({ length: slots }, (_, slot) => {
    const lead = columns[slot]?.weights?.weights[0]?.id
    return lead ? lightOf(lead) : LIME
  })
  const lit = litStage(lights.map(({ shade }) => shade))

  const choose = (slot: number, id: string) => {
    const next = [...ids]
    if (id) next[slot] = id
    else next.splice(slot, 1)
    const wanted = [...new Set(next.filter(Boolean))]
    startTransition(() => router.push(wanted.length > 0 ? hrefOf(wanted) : '/compare', { scroll: false }))
    // The list keeps the same choice, so an emptied comparison stays empty.
    pickStore.write(wanted)
  }

  const picker = (slot: number, empty: string) => {
    const others = columns.filter((_, column) => column !== slot)
    const lists = others.length > 0 ? others.map(({ id }) => scores.with[id] ?? []) : [scores.measured]
    return (
      <StrainField
        className={styles.picker}
        label={SLOT[slot]!}
        quiet
        placeholder={empty}
        name={'abc'[slot]}
        choices={byScore(options, (id) => lists.every((list) => list.includes(id)), others.map(({ name }) => name).join(' and '))}
        value={ids[slot] ?? null}
        taken={others.map(({ id }) => id)}
        onPick={(id) => choose(slot, id)}
        onClear={ids[slot] ? () => choose(slot, '') : undefined}
      />
    )
  }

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

  const hint = (
    <p className={styles.hint}>
      Solid petals are measured shares. Open rings are an order without amounts. <span>Drag to turn them.</span>
    </p>
  )

  return (
    <div
      ref={page}
      className={styles.page}
      style={{ '--columns': slots } as CSSProperties}
      data-pending={pending ? '' : undefined}
      data-leaving={own ? '' : undefined}
    >
      <header className={styles.intro} style={{ '--light': lit } as CSSProperties}>
        <div className={styles.head}>
          {lead ? (
            <>
              <h1 aria-live="polite" data-long={lead.big.length > 15 ? '' : undefined}>
                <span>Compare strains: </span>
                {lead.big}
              </h1>
              <div>
                {example && <p>An example. Change either side.</p>}
                <p>{lead.text}</p>
              </div>
            </>
          ) : (
            <>
              <h1>Compare strains</h1>
              {hint}
            </>
          )}
        </div>
        {/* Without JavaScript the fields are plain selects, and this form loads the page with what was picked. */}
        <form action="/compare" onSubmit={(event) => event.preventDefault()}>
          <CompareStage
            columns={columns}
            slots={slots}
            pair={joined}
            sway={example}
            lights={lights.map(({ glow }) => glow)}
            picker={(slot) => picker(slot, 'Choose one')}
            more={columns.length < MAX && columns.length > 1 && <div className={styles.third}>{picker(2, 'Add a strain')}</div>}
          />
          {finding && (
            <div className={styles.finding}>
              <h2>{finding.headline}</h2>
              <div>
                {finding.detail && <p>{finding.detail}</p>}
                {hint}
              </div>
            </div>
          )}
          <noscript>
            <button type="submit" className={styles.send}>
              Compare
            </button>
          </noscript>
        </form>
      </header>

      {children && <div className={styles.children}>{children}</div>}

      {columns.length > 0 && (
        <>
          <section className={styles.body}>
            {pairs.length > 0 && <Pairs pairs={pairs} columns={columns} rows={rows} scored={joined !== undefined} />}

            <h2>Terpene by terpene</h2>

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
                {measured > 0
                  ? `Largest share in ${columns.find(({ kind }) => kind === 'measured')?.name} first.`
                  : 'In the order of the first ranking.'}
                {showsReference && ` The upright mark repeats the value of ${columns[0]?.name}.`}
                {scale === 'amount' && ' The light line is the spread each source reports.'}
              </caption>
              <thead role="rowgroup">
                <tr role="row">
                  <th scope="col" role="columnheader">
                    Terpene
                  </th>
                  {columns.map(({ id, name, kind }) => (
                    <th key={id} scope="col" role="columnheader">
                      <Link href={`/strains/${id}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
                        <img src={`/blooms/${id}.webp`} alt="" width={48} height={48} />
                        {name}
                      </Link>
                      <small>{kind === 'measured' ? 'measured' : kind === 'ranking' ? 'order only' : 'no data'}</small>
                      <EvidenceChips evidence={columns.find((column) => column.id === id)!.evidence} />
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
            </table>
          </section>

          <section className={styles.background}>
            <h2>Data quality and background</h2>
            <table className={styles.table} role="table">
              <thead role="rowgroup">
                <tr role="row">
                  <th scope="col" role="columnheader">
                    Fact
                  </th>
                  {columns.map(({ id, name }) => (
                    <th key={id} scope="col" role="columnheader">
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody role="rowgroup">
                {factRows
                  .filter((fact) => columns.some(({ facts }) => facts[fact]))
                  .map((fact) => (
                    <tr key={fact} role="row">
                      <th scope="row" role="rowheader">
                        {fact}
                      </th>
                      {columns.map(({ id, facts }) => (
                        <td key={id} role="cell">
                          {facts[fact] || <span className={styles.missing}>None listed</span>}
                        </td>
                      ))}
                    </tr>
                  ))}
              </tbody>
            </table>

            <p className={styles.note}>
              This compares chemistry, not effects, and it describes samples sold under each name. Another
              grower&rsquo;s product can differ. Shop labels{' '}
              <Link href="/strains#shop-labels">do not predict chemistry</Link>.
            </p>
          </section>
        </>
      )}
    </div>
  )
}
