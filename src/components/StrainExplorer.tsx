'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { memo, type ReactNode, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import {
  ANY_PINENE,
  askedSmell,
  filterOptions,
  filterRows,
  filtersToQuery,
  groupOrders,
  isChecked,
  leadCounts,
  matchedNickname,
  matchesTerpene,
  NO_FILTERS,
  parseFilters,
  rowToCard,
  shareOf,
  shelvesOf,
  smellCounts,
  smellInsteadOfName,
  TOP,
  type DataKind,
  type Option,
  type OrderGroup,
  type Shelf,
  type Sort,
  type StrainFilters,
  type StrainRow,
  type View,
} from '@/lib/strainFilters'
import { type Evidence, UNCHECKED } from '@/lib/strainEvidence'
import { percentText } from '@/lib/strainTerpenes'
import { terpeneColor } from '@/lib/terpeneColors'
import { terpeneField } from './strains/field'
import EvidenceChips from './strains/EvidenceChips'
import { MAX_PICKS, pickStore } from './strains/picks'
import StrainCard, { MORE_CBD } from './strains/StrainCard'
import { useKeptFocus } from './strains/useKeptFocus'
import TerpeneBar from './TerpeneBar'
import styles from './StrainExplorer.module.scss'

/** Typing re-renders the list on every key, and most cards stay as they are. */
const Card = memo(StrainCard)

const SMELLS_SHOWN = 12
/** Terpenes that lead this few strains share one tile, so a single strain never looks as weighty as fifty. */
const FEW = 2
const EASE = [0.2, 0.8, 0.2, 1] as const
/** Cards on the first screen, whose pictures should not wait. */
const EAGER = 10

/** The two kinds of data. Each is shown by a bloom from the list, so the picture explains itself and filters too. */
const KINDS: { kind: DataKind; title: string; text: string }[] = [
  { kind: 'measured', title: 'Lab results', text: 'Longer petals, and more of them, mean more of that terpene.' },
  { kind: 'ranking', title: 'Order only', text: 'Open rings: we know which terpenes lead, not how much there is.' },
]

const SHELF: Record<Shelf['kind'], { title: string; text: string }> = {
  measured: { title: 'Measured in a lab', text: 'We know how much of each terpene there is.' },
  order: {
    title: 'We know the order, not the amounts',
    text: 'The sources name their terpenes from most to least and give no numbers. The same order makes the same bloom.',
  },
}

const ICON: Record<View, string> = {
  grid: 'M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z',
  list: 'M2 3h12v2H2zM2 7h12v2H2zM2 11h12v2H2z',
}
/** Blooms scattered in a space, as on the page it leads to. */
const GALAXY_ICON =
  'M5 4.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6zM12 1.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM11.5 9a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2zM4.5 11.6a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8z'
const VIEW_LABEL: Record<View, string> = { grid: 'Pictures', list: 'Table' }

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

/** A menu behind words of our own, so it can stand in a sentence or look like the tile beside it. */
function Menu({
  label,
  value,
  any,
  options,
  onChange,
  children,
  ...rest
}: {
  label: string
  value: string
  /** Text of the empty choice. */
  any: string
  options: Option[]
  onChange: (value: string) => void
  children: React.ReactNode
} & Omit<React.ComponentProps<'span'>, 'onChange'>) {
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
    <span {...rest}>
      <span aria-hidden="true">{children}</span>
      <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{any}</option>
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
    </span>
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

function PotencyText({ row, only }: { row: StrainRow; only: 'thc' | 'cbd' }) {
  const found = row.potency.find(({ key }) => key === only)
  return found ? (
    <>
      {found.amount} {found.unit}, {row.tested}
    </>
  ) : (
    'no figure'
  )
}

/** Said once per shelf, not on every card. The strain's own page always says it. */
const withoutStatus = (evidence: Evidence[]) => evidence.filter(({ text }) => text !== UNCHECKED)

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
const inWords = (count: number) => WORDS[count] ?? String(count)
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

const SMELLS_IN_GROUP = 3
const smellsOf = ({ described }: StrainRow, wanted: string) =>
  described.includes(wanted) ? [wanted, ...described.filter((word) => word !== wanted).slice(0, SMELLS_IN_GROUP - 1)] : described.slice(0, SMELLS_IN_GROUP)

/** How many sources of a shelf nobody opened yet, and a switch that leaves those strains out. */
function Status({ rows, only, onChange }: { rows: StrainRow[]; only: boolean; onChange: (source: string) => void }) {
  const open = rows.filter((row) => !isChecked(row)).length
  if (!only && open === 0) return null
  return (
    <p>
      {only
        ? 'Only strains whose source we have checked.'
        : open === rows.length
          ? 'Not yet checked at the source.'
          : `${open} of them ${open === 1 ? 'is' : 'are'} not yet checked at the source.`}{' '}
      {(only || open < rows.length) && (
        <button type="button" onClick={() => onChange(only ? '' : 'checked')}>
          {only ? 'Show all' : open === 1 ? 'Hide it' : 'Hide those'}
        </button>
      )}
    </p>
  )
}

function Bloom({ id, className, size = 440 }: { id: string; className?: string; size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
  return <img className={className} src={`/blooms/${id}.webp`} alt="" width={size} height={size} />
}

/** The note stands below this many cards: three rows on a phone, about two elsewhere. */
const BEFORE_NOTE = 6

export default function StrainExplorer({ rows, note }: { rows: StrainRow[]; /** A band between the first cards. */ note?: ReactNode }) {
  const params = useSearchParams()
  const reduceMotion = useReducedMotion()
  const [filters, setFilters] = useState<StrainFilters>(() => parseFilters(params))
  const [open, setOpen] = useState(false)
  const picked = useSyncExternalStore(pickStore.subscribe, pickStore.read, pickStore.readOnServer)
  const results = useRef<HTMLDivElement>(null)
  const page = useRef<HTMLDivElement>(null)
  // On with the next strain in the tray, or with the smell just chosen, or else with the list.
  useKeptFocus(page, ({ element }, root) => {
    const inTray = element.getAttribute('aria-label')?.startsWith('Remove')
    const after = inTray ? '[data-tray] ul button' : '[data-understood] select'
    return root.querySelector<HTMLElement>(after) ?? results.current
  })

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

  const set = (change: Partial<StrainFilters>) => {
    setFilters((current) => ({ ...current, ...change }))
    // Deep in the list, a new answer starts at its top.
    if ((results.current?.getBoundingClientRect().top ?? 0) < 0) results.current?.scrollIntoView()
  }

  const options = useMemo(() => filterOptions(rows), [rows])
  const visible = useMemo(() => filterRows(rows, filters), [rows, filters])
  const shelves = shelvesOf(visible, filters.q.trim() !== '')
  const cards = useMemo(
    () => new Map(rows.map((row) => [row.id, rowToCard(row, filters.has, filters.aroma)])),
    [rows, filters.has, filters.aroma],
  )
  const notes = useMemo(() => new Map(rows.map((row) => [row.id, withoutStatus(row.evidence)])), [rows])
  const [leads, rareLeads] = useMemo(() => {
    const all = leadCounts(rows)
    return [all.filter(({ count }) => count > FEW), all.filter(({ count }) => count <= FEW)]
  }, [rows])
  const rareLead = rareLeads.find(({ id }) => id === filters.lead)
  const ofStrain = filters.aroma && !filters.aroma.startsWith('terpene-') ? filters.aroma : ''
  const smells = useMemo(() => {
    const words = smellCounts(rows).map(({ word }) => word)
    const common = words.slice(0, SMELLS_SHOWN)
    // A link may ask for a rare smell, which then needs a button to switch it off.
    return ofStrain && words.includes(ofStrain) && !common.includes(ofStrain) ? [ofStrain, ...common.slice(0, -1)] : common
  }, [rows, ofStrain])
  const strip = useRef<HTMLDivElement>(null)
  // On a phone the smells are one line to swipe. The chosen one has to be in view.
  useEffect(() => {
    const line = strip.current
    const chosen = line?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!line || !chosen) return
    const [from, to] = [line.getBoundingClientRect(), chosen.getBoundingClientRect()]
    if (to.right > from.right - 24 || to.left < from.left) line.scrollLeft += to.left - from.left - (from.width - to.width) / 2
  }, [ofStrain])
  const smell = useMemo(() => smellInsteadOfName(rows, filters.q), [rows, filters.q])
  const alsoSmell = useMemo(() => (smell ? null : askedSmell(rows, filters.q)), [rows, filters.q, smell])
  // Strains with the smell asked for, before the other filters.
  const smelling = useMemo(
    () => (filters.aroma || smell ? filterRows(rows, { ...NO_FILTERS, aroma: filters.aroma, q: filters.q }).length : 0),
    [rows, filters.aroma, filters.q, smell],
  )
  // Counts on the controls answer "how many would I see", given every other filter.
  const reachable = useMemo(
    () => new Map(leadCounts(filterRows(rows, { ...filters, lead: '' })).map(({ id, count }) => [id, count])),
    [rows, filters],
  )
  const ofKind = useMemo(() => {
    const found = filterRows(rows, { ...filters, kind: '' })
    return (kind: DataKind) => found.filter((row) => row.kind === kind)
  }, [rows, filters])

  const hasName = options.has.find(({ value }) => value === filters.has)?.label
  const sorts: (Option & { value: Sort })[] = [
    { value: 'samples', label: 'Most samples' },
    { value: 'name', label: 'Name' },
    { value: 'lead', label: 'Leading terpene' },
    { value: 'share', label: hasName ? `Most ${hasName.toLowerCase()}` : 'Most one-sided profile' },
    { value: 'thc', label: 'Highest THC figure' },
    { value: 'cbd', label: 'Highest CBD figure' },
  ]
  const active = (['lead', 'has', 'aroma', 'kind', 'type', 'potency', 'source'] as const).filter((key) => filters[key]).length
  const anyFilter = active > 0 || Boolean(filters.q.trim())
  const clear = () => setFilters((current) => ({ ...NO_FILTERS, sort: current.sort, view: current.view }))

  const groupOf = (row: StrainRow): string => {
    if (filters.sort === 'lead') return row.terpenes[0]?.name ?? 'No data'
    return filters.sort === 'name' ? row.name.charAt(0).toUpperCase() : ''
  }

  const byPotency = filters.sort === 'thc' || filters.sort === 'cbd' ? filters.sort : null
  const figures = byPotency !== null || filters.potency !== ''
  // Strains with one order stand together, unless the visitor asked for a list by name, match or THC.
  const byOrder = !filters.q.trim() && !byPotency && filters.sort !== 'name'
  const withFigure = rows.filter(({ potency }) => potency.length > 0).length
  const withSmell = rows.filter(({ described }) => described.length > 0).length

  const toggle = (id: string) =>
    pickStore.write(picked.includes(id) ? picked.filter((other) => other !== id) : [...picked, id])
  const pickedRows = picked.flatMap((id) => rows.find((row) => row.id === id) ?? [])
  const compareHref = `/compare?${pickedRows.map(({ id }, index) => `${'abc'[index]}=${id}`).join('&')}`

  const pick = ({ id, name }: StrainRow, className: string | undefined) => (
    <label className={className} data-on={picked.includes(id) ? '' : undefined}>
      <input
        type="checkbox"
        checked={picked.includes(id)}
        disabled={!picked.includes(id) && picked.length >= MAX_PICKS}
        onChange={() => toggle(id)}
      />
      <span>
        Compare <b>{name}</b>
      </span>
    </label>
  )

  // Cards are only measured again when their order changes, not on every key press or tick.
  const order = shelves.flatMap((shelf) => shelf.rows).map(({ id }) => id).join()

  const grid = (shown: StrainRow[], eager: number) => (
    <ul className={styles.grid} data-card-grid>
      <AnimatePresence initial={false}>
        {shown.flatMap((row, index) => [
          index === BEFORE_NOTE && eager > 0 && note && !anyFilter && (
            <li key="note" className={styles.band}>
              {note}
            </li>
          ),
          <motion.li
            key={row.id}
            layout={reduceMotion ? false : 'position'}
            layoutDependency={order}
            initial={reduceMotion ? false : { opacity: 0, scale: 0.86 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <Card
              strain={cards.get(row.id)!}
              mark={filters.has}
              lazy={index >= eager}
              nickname={matchedNickname(row, filters.q)}
              potency={figures ? row.potency : undefined}
              tested={row.tested}
              evidence={notes.get(row.id)}
            />
            {pick(row, styles.add)}
          </motion.li>,
        ])}
      </AnimatePresence>
    </ul>
  )

  const orders = ({ groups, alone }: { groups: OrderGroup[]; alone: StrainRow[] }) => (
    <>
      <ul className={styles.orders}>
        {groups.map(({ key, rows: [first, ...others], total }) => {
          const members = [first!, ...others]
          return (
            <li key={key} className={styles.order} data-large={members.length > 4 ? '' : undefined}>
              <Bloom id={first!.id} />
              <div>
                <h3>
                  {members.length === total
                    ? `These ${inWords(total)} share one order`
                    : `${capital(inWords(members.length))} of the ${inWords(total)} strains with this order`}
                </h3>
                <ol>
                  {first!.terpenes.map(({ id, name }) => (
                    <li key={id}>
                      <i style={{ color: terpeneColor(id) }} /> {name}
                    </li>
                  ))}
                </ol>
              </div>
              <ul>
                {members.map((row) => (
                  <li key={row.id}>
                    <div>
                      <Link href={`/strains/${row.id}`}>{row.name}</Link>
                      <span>{row.described.length > 0 ? smellsOf(row, filters.aroma).join(', ') : 'no smell on record'}</span>
                      {row.cbd && <b className={styles.cbd}>{MORE_CBD}</b>}
                    </div>
                    {pick(row, styles.add)}
                  </li>
                ))}
              </ul>
            </li>
          )
        })}
      </ul>
      {alone.length > 0 && (
        <>
          {groups.length > 0 && <h3 className={styles.alone}>An order of their own</h3>}
          {grid(alone, 0)}
        </>
      )}
    </>
  )

  const table = (shown: StrainRow[]) => (
    <>
      <div className={styles.columns} aria-hidden="true">
        <span>Strain</span>
        <span>All reported terpenes</span>
        <span>{byPotency ? byPotency.toUpperCase() : hasName && filters.has ? hasName : 'Main terpenes'}</span>
        <span>Label</span>
        <span>Compare</span>
      </div>
      <ul className={styles.list} data-sort={filters.sort}>
        {shown.map((row, index) => {
          const group = groupOf(row)
          const previous = shown[index - 1]
          const first = group !== '' && (!previous || groupOf(previous) !== group)
          return (
            <motion.li
              key={row.id}
              layout={reduceMotion ? false : 'position'}
              layoutDependency={order}
              transition={{ duration: 0.4, ease: EASE }}
              data-first={first ? '' : undefined}
            >
              <span className={styles.group}>{first && group}</span>
              <Link href={`/strains/${row.id}`}>
                {row.name}
                {matchedNickname(row, filters.q) && <small>also called {matchedNickname(row, filters.q)}</small>}
              </Link>
              <TerpeneBar segments={row.terpenes} focus={filters.has} />
              <span className={styles.lead}>
                {byPotency ? <PotencyText row={row} only={byPotency} /> : <Lead row={row} focus={filters.has} />}
                <EvidenceChips evidence={notes.get(row.id)!} />
              </span>
              <span className={styles.type}>{row.type ?? 'unlabelled'}</span>
              {pick(row, styles.pick)}
            </motion.li>
          )
        })}
      </ul>
    </>
  )

  return (
    <div ref={page} className={styles.page}>
      <section className={styles.stage} data-searching={filters.q.trim() ? '' : undefined} data-smell={filters.aroma ? '' : undefined}>
        <div className={styles.ask}>
          <h1>Strains</h1>
          <form className={styles.search} action="/strains" role="search" onSubmit={(event) => event.preventDefault()}>
            <label htmlFor="strain-q">Name, nickname or smell</label>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="8.5" cy="8.5" r="6" />
              <path d="m13 13 5 5" />
            </svg>
            <input
              id="strain-q"
              type="search"
              name="q"
              autoComplete="off"
              placeholder="Name or smell"
              value={filters.q}
              onChange={(event) => set({ q: event.target.value })}
            />
          </form>
          <fieldset className={styles.smells} data-used={filters.aroma ? '' : undefined}>
            <legend>Smells like</legend>
            <div ref={strip}>
              {smells.map((word) => (
                <button
                  key={word}
                  type="button"
                  aria-pressed={filters.aroma === word}
                  onClick={() => set({ aroma: filters.aroma === word ? '' : word })}
                >
                  {word}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <div
          className={styles.kinds}
          role="group"
          aria-label="Kind of data"
          data-used={filters.kind ? '' : undefined}
        >
          {KINDS.map(({ kind, title, text }) => {
            const found = ofKind(kind)
            const shown = found[0] ?? rows.find((row) => row.kind === kind)
            return (
              <button
                key={kind}
                type="button"
                aria-pressed={filters.kind === kind}
                data-dim={(filters.kind && filters.kind !== kind) || found.length === 0 ? '' : undefined}
                onClick={() => set({ kind: filters.kind === kind ? '' : kind })}
              >
                <span className={styles.picture}>
                  <AnimatePresence initial={false}>
                    {shown && (
                      <motion.span
                        key={shown.id}
                        initial={reduceMotion ? false : { scale: 0.4, opacity: 0, rotate: -40 }}
                        animate={{ scale: 1, opacity: 1, rotate: 0 }}
                        exit={reduceMotion ? undefined : { scale: 0.7, opacity: 0, transition: { duration: 0.18 } }}
                        transition={{ duration: 0.6, ease: EASE }}
                      >
                        <Bloom id={shown.id} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
                <strong>
                  {title} <small>{found.length}</small>
                </strong>
                <span>{text}</span>
              </button>
            )
          })}
        </div>

        <fieldset className={styles.leads} data-used={filters.lead ? '' : undefined}>
          <legend>Main terpene</legend>
          <div>
            {leads.map(({ id, name, count }) => (
              <button
                key={id}
                type="button"
                aria-pressed={filters.lead === id}
                data-empty={reachable.has(id) ? undefined : ''}
                data-dim={filters.lead && filters.lead !== id ? '' : undefined}
                style={{ ...terpeneField(id), flexGrow: count }}
                onClick={() => set({ lead: filters.lead === id ? '' : id })}
              >
                <span>{name}</span> <small>{reachable.get(id) ?? 0}</small>
              </button>
            ))}
            <Menu
              className={styles.rare}
              label="Another main terpene"
              any="Any"
              value={rareLead?.id ?? ''}
              options={rareLeads.map(({ id, name }) => ({ value: id, label: `${name} (${reachable.get(id) ?? 0})` }))}
              onChange={(lead) => set({ lead })}
              data-on={rareLead ? '' : undefined}
              style={rareLead && terpeneField(rareLead.id)}
            >
              {rareLead?.name ?? 'Another one'}{' '}
              <small>{(rareLead ? [rareLead] : rareLeads).reduce((sum, { id }) => sum + (reachable.get(id) ?? 0), 0)}</small>
            </Menu>
          </div>
        </fieldset>
      </section>

      <div className={styles.toolbar}>
        <p aria-live="polite">
          <strong>{visible.length}</strong> <span>{visible.length === 1 ? 'strain' : 'strains'}</span>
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
          <Choice label="Shop label" value={filters.type} options={options.type} onChange={(type) => set({ type })} />
          <Choice
            label="THC and CBD"
            value={filters.potency}
            options={options.potency}
            onChange={(potency) => set({ potency })}
          />
          <Choice
            label="Sort by"
            value={filters.sort}
            options={sorts}
            any={null}
            onChange={(sort) => set({ sort: sort as Sort })}
          />
        </div>
        {anyFilter && (
          <button type="button" className={styles.clear} onClick={clear}>
            Clear <span>filters</span>
          </button>
        )}
        <div className={styles.views} role="group" aria-label="Show strains as">
          {(['grid', 'list'] as const).map((view) => (
            <button
              key={view}
              type="button"
              aria-pressed={filters.view === view}
              aria-label={VIEW_LABEL[view]}
              title={VIEW_LABEL[view]}
              onClick={() => set({ view })}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d={ICON[view]} />
              </svg>
            </button>
          ))}
          <Link href="/strains/galaxy">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d={GALAXY_ICON} />
            </svg>
            <span>Galaxy</span>
          </Link>
        </div>
      </div>

      <div ref={results} tabIndex={-1} className={styles.results} data-searching={filters.q.trim() ? '' : undefined}>
        {filters.type && (
          <p className={styles.note}>
            Indica, sativa and hybrid are shop labels. They do not predict which terpenes are inside.{' '}
            <a href="#shop-labels">What studies found</a>
          </p>
        )}
        {(filters.aroma || smell) && visible.length > 0 && (
          <div className={styles.understood} data-understood>
            <p>
              {visible.length < smelling ? `${visible.length} of ${smelling}` : smelling} {smelling === 1 ? 'strain' : 'strains'}{' '}
              {filters.aroma.startsWith('terpene-') ? 'with a main terpene that smells' : 'described as'}{' '}
              {filters.aroma ? (
                <Menu
                  className={styles.word}
                  label="Change the smell"
                  any="Any smell"
                  value={filters.aroma}
                  options={options.aroma}
                  onChange={(aroma) => set({ aroma })}
                >
                  {filters.aroma.replace('terpene-', '')}
                </Menu>
              ) : (
                smell?.text
              )}
            </p>
            {smell && (
              <div>
                <span>No strain is called “{filters.q.trim()}”, so we read it as a smell.</span>
                {smell.words.length > 1 &&
                  smell.words.map((aroma) => (
                    <button key={aroma} type="button" onClick={() => set({ q: '', aroma })}>
                      Only {aroma}
                    </button>
                  ))}
                <button type="button" onClick={clear}>
                  Show all {rows.length}
                </button>
              </div>
            )}
            {!filters.aroma.startsWith('terpene-') && (
              <small>For {rows.length - withSmell} other strains we have no source for the smell.</small>
            )}
          </div>
        )}
        {alsoSmell && visible.length > 0 && (
          <p className={styles.alsoSmell}>
            These have it in the name. Looking for the smell?
            <button type="button" onClick={() => set({ q: '', aroma: alsoSmell.words[0] })}>
              Strains described as {alsoSmell.words[0]}
            </button>
          </p>
        )}
        {(filters.potency || byPotency) && (
          <p className={styles.note}>
            We have a lab figure for {withFigure} of {rows.length} strains, often from very few flowers. The same name can
            test very differently elsewhere.
          </p>
        )}
        {visible.length === 0 ? (
          <div className={styles.empty}>
            <h2>Nothing here matches all of that</h2>
            <p>
              We only list strains with a source, so the gap may be in our data. With the numbers from a lab label you can{' '}
              <Link href="/strains/yours">draw the bloom of your own jar</Link>.
            </p>
            <button type="button" onClick={clear}>
              Show all {rows.length} strains
            </button>
          </div>
        ) : (
          shelves.map(({ kind, rows: shown }, place) => (
            <section key={kind} className={styles.shelf} data-kind={kind}>
              <div className={styles.shelfHead}>
                <h2>{SHELF[kind].title}</h2>
                <p>
                  {shown.length} of {rows.length} strains. {SHELF[kind].text}
                </p>
                {shown.some((row) => row.cbd) && (
                  <p>
                    <b className={styles.cbd}>{MORE_CBD}</b> stands where a source says so. Without it, THC leads or we have no figure.
                  </p>
                )}
                <Status rows={shown} only={filters.source === 'checked'} onChange={(source) => set({ source })} />
                {kind === 'measured' && !anyFilter && (
                  <p>
                    A lab label on your jar? <Link href="/strains/yours">Draw its bloom</Link>
                  </p>
                )}
              </div>
              {filters.view === 'list'
                ? table(shown)
                : kind === 'order' && byOrder
                  ? orders(groupOrders(shown, rows, filters.sort === 'samples'))
                  : grid(shown, place === 0 ? EAGER : 0)}
            </section>
          ))
        )}
      </div>

      <AnimatePresence>
        {pickedRows.length > 0 && (
          <motion.div
            className={styles.tray}
            data-tray
            role="region"
            aria-label="Strains to compare"
            initial={reduceMotion ? false : { y: '140%' }}
            animate={{ y: 0 }}
            exit={reduceMotion ? undefined : { y: '140%' }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <ul>
              <AnimatePresence initial={false} mode="popLayout">
                {pickedRows.map(({ id, name }) => (
                  <motion.li
                    key={id}
                    layout={reduceMotion ? false : 'position'}
                    initial={reduceMotion ? false : { scale: 0, rotate: -90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={reduceMotion ? undefined : { scale: 0 }}
                    transition={{ duration: 0.35, ease: EASE }}
                  >
                    <button
                      type="button"
                      aria-label={`Remove ${name}`}
                      title={`Remove ${name}`}
                      onClick={() => toggle(id)}
                    >
                      <Bloom id={id} size={64} />
                    </button>
                    <span>{name}</span>
                  </motion.li>
                ))}
              </AnimatePresence>
              {Array.from({ length: MAX_PICKS - pickedRows.length }, (_, index) => (
                <li key={`free-${index}`} className={styles.free} aria-hidden="true" />
              ))}
            </ul>
            <button type="button" className={styles.reset} onClick={() => pickStore.write([])}>
              Clear
            </button>
            <Link href={compareHref}>{pickedRows.length === 1 ? 'Pick one more' : `Compare ${pickedRows.length}`}</Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
