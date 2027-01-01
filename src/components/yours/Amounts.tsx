'use client'

import { useId, useRef, useState } from 'react'
import { percentText } from '@/lib/strainTerpenes'
import { terpeneColor } from '@/lib/terpeneColors'
import type { JarTerpene } from './data'
import {
  type Jar,
  type LabStrain,
  NAME_LENGTH,
  profileOf,
  toAmount,
  totalOf,
  totalTooSmall,
  UNIT_LABEL,
  UNIT_SPOKEN,
  type Unit,
  UNITS,
  unlistedOf,
} from './jar'
import { readLabel } from './label'
import { partColor } from './profile'
import { amountText, withUnit, fromSlide, SLIDE_STEPS, toSlide } from './numbers'
import styles from './Amounts.module.scss'

interface AmountsProps {
  jar: Jar
  terpenes: JarTerpene[]
  nameOf: (id: string) => string
  starters: LabStrain[]
  strains: LabStrain[]
  onName: (name: string) => void
  onUnit: (unit: Unit) => void
  onAmount: (id: string, value: number | null) => void
  onTotal: (total: number | null) => void
  onReplace: (amounts: Record<string, number>, unit: Unit | null, total: number | null) => void
  onStart: (id: string) => void
  onFocus: (id: string | null) => void
}

/** Rows that are there from the start. Labels list these most often. */
const COMMON = 8
const EXAMPLE = 'Myrcene 0.52%, Limonene 0.31%, Caryophyllene 0.28%'

const listed = new Intl.ListFormat('en-GB')

export default function Amounts(props: AmountsProps) {
  const [full, setFull] = useState(false)
  const { jar, terpenes, nameOf, starters, strains, onName, onUnit, onAmount, onTotal, onReplace, onStart, onFocus } =
    props
  const empty = Object.keys(jar.amounts).length === 0
  const [more, setMore] = useState(false)
  const [tool, setTool] = useState<'paste' | 'strain' | null>(null)
  const [said, setSaid] = useState('')
  const field = useId()

  const ids = terpenes.map(({ id }) => id)
  if (jar.amounts.pinene !== undefined) ids.splice(6, 0, 'pinene')
  const shown = ids.filter((id, index) => more || index < COMMON || jar.amounts[id] !== undefined)
  const hidden = ids.length - shown.length

  const start = (id: string) => {
    onStart(id)
    setTool(null)
    const { name, samples } = strains.find((strain) => strain.id === id)!
    const from =
      samples === null ? 'lab results' : samples === 1 ? 'one lab sample' : `the average of ${samples} lab samples`
    setSaid(`These are the amounts of ${name}, from ${from}. Now change them to what your label says.`)
  }
  const paste = (text: string) => {
    const { amounts, unit, total, unknown, unsure } = readLabel(text)
    const count = Object.keys(amounts).length
    const skipped = unknown.length > 0 ? ` We have no data on ${listed.format(unknown)}, so that is left out.` : ''
    if (count === 0) {
      setSaid(`We found no terpene with a number in that text.${skipped} Try one per line, like “Myrcene 0.52%”.`)
      return
    }
    onReplace(amounts, unit, total)
    setTool(null)
    const check =
      unsure.length > 0
        ? ` There were several numbers next to ${listed.format(unsure.map(nameOf))}, so check those.`
        : ''
    const none = Object.keys(amounts).filter((id) => amounts[id] === 0)
    const zero =
      none.length > 0 ? ` The lab found no measurable ${listed.format(none.map(nameOf))}, so that counts as 0.` : ''
    const sum = total === null ? '' : ` and a total of ${withUnit(total, unit ?? jar.unit)}`
    setSaid(`Found ${count} ${count === 1 ? 'terpene' : 'terpenes'}${sum}.${zero}${skipped}${check}`)
  }

  const starting = empty || tool === 'strain'
  const pasting = empty || tool === 'paste'
  return (
    <form
      className={styles.panel}
      action="/strains/yours"
      onSubmit={(event) => event.preventDefault()}
      onPointerLeave={() => onFocus(null)}
    >
      <label className={styles.name}>
        <span>Name on the jar</span>
        <input
          type="text"
          name="name"
          value={jar.name}
          aria-describedby="name-length"
          placeholder="Your jar"
          autoComplete="off"
          onChange={(event) => {
            setFull([...event.target.value].length >= NAME_LENGTH)
            onName(event.target.value)
          }}
        />
      </label>
      <p id="name-length" className={styles.room} role="status">
        {full && `A name has room for ${NAME_LENGTH} letters.`}
      </p>

      {empty ? (
        <p className={styles.lead}>Read the terpenes off a label or lab report and watch them bloom.</p>
      ) : (
        <div className={styles.tools}>
          <button
            type="button"
            aria-expanded={tool === 'paste'}
            onClick={() => setTool(tool === 'paste' ? null : 'paste')}
          >
            Paste label
          </button>
          <button
            type="button"
            aria-expanded={tool === 'strain'}
            onClick={() => setTool(tool === 'strain' ? null : 'strain')}
          >
            Pick a strain
          </button>
          <button
            type="button"
            onClick={() => {
              onReplace({}, null, null)
              setSaid('')
              setTool(null)
            }}
          >
            Empty
          </button>
        </div>
      )}
      {pasting && <Paste onPaste={paste} focused={tool === 'paste'} />}
      {starting && (
        <fieldset className={styles.starters}>
          <legend>{empty ? 'Or start from a tested strain and change it' : 'Start from a tested strain'}</legend>
          <div>
            {starters.map(({ id, name }) => (
              <button key={id} type="button" onClick={() => start(id)}>
                {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
                <img src={`/blooms/${id}.webp`} alt="" width={96} height={96} />
                {name}
              </button>
            ))}
          </div>
          <select
            aria-label="Any tested strain"
            value=""
            onChange={(event) => event.target.value && start(event.target.value)}
          >
            <option value="">All {strains.length} strains measured in flower</option>
            {[...strains]
              .sort((a, b) => a.name.localeCompare(b.name, 'en'))
              .map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
          </select>
        </fieldset>
      )}
      <p className={styles.said} role="status">
        {said}
      </p>

      <fieldset className={styles.units}>
        <legend>{empty ? 'Or set the amounts yourself' : 'Amounts'}</legend>
        {UNITS.map((unit) => (
          <label key={unit}>
            <input type="radio" name="unit" value={unit} checked={jar.unit === unit} onChange={() => onUnit(unit)} />
            <span aria-label={UNIT_SPOKEN[unit]}>{unit === 'percent' ? '% of weight' : 'mg/g'}</span>
          </label>
        ))}
      </fieldset>

      <ul className={styles.rows}>
        {!empty && <TotalRow key={jar.unit} jar={jar} nameOf={nameOf} field={`${field}total`} onTotal={onTotal} />}
        {shown.map((id) => (
          <Row
            key={`${id} ${jar.unit}`}
            id={id}
            field={`${field}${id}`}
            name={nameOf(id)}
            unit={jar.unit}
            value={jar.amounts[id]}
            onAmount={onAmount}
            onFocus={onFocus}
          />
        ))}
      </ul>
      {(hidden > 0 || more) && (
        <button type="button" className={styles.more} aria-expanded={more} onClick={() => setMore(!more)}>
          {more ? 'Show fewer' : `${hidden} more terpenes`}
        </button>
      )}
      <p className={styles.hint}>Type 0 where the lab looked and found none. Leave out what the label does not list.</p>
      <noscript>
        <button type="submit" className={styles.more}>
          Show my jar
        </button>
      </noscript>
    </form>
  )
}

function Paste({ onPaste, focused }: { onPaste: (text: string) => void; focused: boolean }) {
  const area = useRef<HTMLTextAreaElement>(null)
  return (
    <div className={styles.paste}>
      <label>
        <span>Paste what the label says</span>
        <textarea
          ref={area}
          rows={2}
          autoFocus={focused}
          placeholder={EXAMPLE}
          spellCheck={false}
          onPaste={(event) => {
            // Pasting into an empty field is all it takes.
            const text = event.clipboardData.getData('text')
            if (event.currentTarget.value.trim() === '' && Object.keys(readLabel(text).amounts).length > 0) {
              event.preventDefault()
              onPaste(text)
            }
          }}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey)) return
            event.preventDefault()
            onPaste(event.currentTarget.value)
          }}
        />
      </label>
      <button type="button" onClick={() => onPaste(area.current!.value)}>
        Read it
      </button>
    </div>
  )
}

/** The sum on the label. What its terpenes do not add up to stays bare in the bar, like the petals in the bloom. */
function TotalRow({
  jar,
  nameOf,
  field,
  onTotal,
}: {
  jar: Jar
  nameOf: (id: string) => string
  field: string
  onTotal: (total: number | null) => void
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const missing = unlistedOf(jar)
  const wrong = draft !== null && draft.trim() !== '' && toAmount(draft, jar.unit) === null
  return (
    <li className={styles.total}>
      <label htmlFor={field}>Total on the label</label>
      <div className={styles.stack} aria-hidden="true">
        {profileOf(jar).map(({ id, share }) => (
          <i
            key={id}
            title={`${nameOf(id)} ${percentText(share)}`}
            style={{ width: `${share * 100}%`, background: partColor(id) }}
          />
        ))}
      </div>
      <span className={styles.number}>
        <input
          id={field}
          name="total"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder={amountText(totalOf(jar))}
          value={draft ?? (jar.total === null ? '' : amountText(jar.total))}
          aria-invalid={wrong || undefined}
          aria-describedby={`${field}note`}
          onChange={(event) => {
            const text = event.target.value.slice(0, 8)
            setDraft(text)
            const next = toAmount(text, jar.unit)
            if (next !== null || text.trim() === '') onTotal(next || null)
          }}
          onBlur={() => setDraft(null)}
        />
        <small aria-hidden="true">{UNIT_LABEL[jar.unit]}</small>
      </span>
      <p id={`${field}note`}>
        {missing > 0
          ? `${percentText(missing / (jar.total ?? missing))} of this total is not listed by name. Those petals stay bare.`
          : totalTooSmall(jar)
            ? `That is less than the ${withUnit(totalOf(jar), jar.unit)} the terpenes add up to, so we use their sum.`
            : jar.total === null && 'If the label gives a total, type it here to see how much it leaves out.'}
      </p>
    </li>
  )
}

interface RowProps {
  id: string
  field: string
  name: string
  unit: Unit
  value: number | undefined
  onAmount: (id: string, value: number | null) => void
  onFocus: (id: string | null) => void
}

function Row({ id, field, name, unit, value, onAmount, onFocus }: RowProps) {
  /** What is being typed, which may not be a number yet. */
  const [draft, setDraft] = useState<string | null>(null)
  const step = value === undefined ? 0 : toSlide(value, unit)
  const wrong = draft !== null && draft.trim() !== '' && toAmount(draft, unit) === null
  return (
    <li
      style={{ '--color': terpeneColor(id), '--step': step / SLIDE_STEPS } as React.CSSProperties}
      data-set={value !== undefined ? '' : undefined}
      onPointerEnter={(event) => event.pointerType === 'mouse' && onFocus(value ? id : null)}
      onFocus={() => onFocus(value ? id : null)}
      onBlur={() => onFocus(null)}
    >
      <label htmlFor={field}>{name}</label>
      <input
        className={styles.slide}
        type="range"
        min={0}
        max={SLIDE_STEPS}
        value={step}
        aria-label={`${name}, slider`}
        aria-valuetext={value === undefined ? 'not entered' : `${amountText(value)} ${UNIT_SPOKEN[unit]}`}
        onChange={(event) => {
          const next = Number(event.target.value)
          onAmount(id, next === 0 ? null : fromSlide(next, unit))
        }}
      />
      <span className={styles.number}>
        <input
          id={field}
          name={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder="–"
          value={draft ?? (value === undefined ? '' : amountText(value))}
          aria-invalid={wrong || undefined}
          onChange={(event) => {
            const text = event.target.value.slice(0, 8)
            setDraft(text)
            const next = toAmount(text, unit)
            if (next !== null || text.trim() === '') onAmount(id, next)
          }}
          onBlur={() => setDraft(null)}
        />
        <small aria-hidden="true">{UNIT_LABEL[unit]}</small>
      </span>
    </li>
  )
}
