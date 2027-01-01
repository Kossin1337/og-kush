'use client'

import { shortName } from '@/lib/genealogy'
import { Fragment, useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from 'react'
import { normalise, searchStrains } from '@/lib/search'
import type { StrainChoice } from '@/lib/strainChoices'
import Bloom from './history/Bloom'
import styles from './StrainField.module.scss'

interface Props {
  label: string
  /** The label is for screen readers only. */
  quiet?: boolean
  choices: StrainChoice[]
  value: string | null
  onPick?: (id: string) => void
  /** Offers a button that empties the field. */
  onClear?: () => void
  placeholder?: string
  /** Name in the form around it. */
  name?: string
  required?: boolean
  /** Ids that cannot be picked here, because they are picked next to it. */
  taken?: string[]
  className?: string
}

const never = () => () => {}
const GAP = 8
/** Less room than this under the field, in px, and the list goes elsewhere. */
const TIGHT = 280
const TALLEST = 460

/**
 * A field that finds a strain by name, nickname or near spelling. Until scripts run it is a plain select with the same
 * name, so the form around it works either way.
 */
export default function StrainField({ label, quiet, choices, value, onPick, onClear, placeholder = 'Find a strain', name, required, taken = [], className = '' }: Props) {
  const scripted = useSyncExternalStore(never, () => true, () => false)
  const id = useId()
  const box = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  /** Whether the open list has been scrolled to its starting place. */
  const seen = useRef(false)
  /** For forms that read the field when they are sent, without an owner that keeps the value. */
  const [own, setOwn] = useState(value)
  const [open, setOpen] = useState(false)
  /** Null until something is typed: then the field shows the picked name and the list shows everything. */
  const [query, setQuery] = useState<string | null>(null)
  const [active, setActive] = useState(0)
  const [missing, setMissing] = useState(false)

  const current = onPick ? value : own
  const picked = choices.find((choice) => choice.id === current)
  const free = choices.filter((choice) => !taken.includes(choice.id))
  const searching = query !== null && query.trim() !== ''
  const matches = searching ? searchStrains(free, query) : free
  const groups: { name: string; from: number; items: StrainChoice[] }[] = []
  matches.forEach((choice, i) => {
    const group = searching ? '' : (choice.group ?? '')
    const last = groups.at(-1)
    if (last && last.name === group) last.items.push(choice)
    else groups.push({ name: group, from: i, items: [choice] })
  })

  const show = (at?: number) => {
    setActive(at ?? Math.max(0, free.findIndex((choice) => choice.id === current)))
    setOpen(true)
  }
  const close = () => {
    setOpen(false)
    setQuery(null)
  }
  const pick = (choice: StrainChoice | undefined) => {
    if (!choice) return
    setOwn(choice.id)
    setMissing(false)
    onPick?.(choice.id)
    close()
  }

  // The list lies in the top layer, where nothing can cut it off, and follows the field.
  useEffect(() => {
    const [field, popup] = [box.current, list.current]
    if (!open || !field || !popup) return
    popup.showPopover?.()
    const place = () => {
      const { left, top, bottom, width } = field.getBoundingClientRect()
      // With a phone's keyboard open only the visual viewport can be seen.
      const seen = window.visualViewport
      const start = seen?.offsetTop ?? 0
      const end = start + (seen?.height ?? window.innerHeight)
      const [below, above] = [end - bottom - GAP * 2, top - start - GAP * 2]
      const up = below < TIGHT && above > below
      const wide = Math.min(Math.max(width, 300), document.documentElement.clientWidth - GAP * 2)
      popup.style.width = `${wide}px`
      popup.style.left = `${Math.max(GAP, Math.min(left, document.documentElement.clientWidth - wide - GAP))}px`
      popup.style.top = up ? 'auto' : `${bottom + GAP}px`
      popup.style.bottom = up ? `${document.documentElement.clientHeight - top + GAP}px` : 'auto'
      popup.style.maxHeight = `${Math.max(120, Math.min(TALLEST, up ? above : below))}px`
    }
    const settle = () => {
      const end = (window.visualViewport?.offsetTop ?? 0) + (window.visualViewport?.height ?? window.innerHeight)
      // A phone has no room to spare: bring the field to the top and give the list the rest.
      if (window.innerWidth < 768 && end - field.getBoundingClientRect().bottom < TIGHT) field.scrollIntoView({ block: 'start', behavior: 'instant' })
      place()
    }
    settle()
    window.visualViewport?.addEventListener('resize', settle)
    window.addEventListener('scroll', place, { passive: true, capture: true })
    window.addEventListener('resize', place)
    return () => {
      window.visualViewport?.removeEventListener('resize', settle)
      window.removeEventListener('scroll', place, { capture: true })
      window.removeEventListener('resize', place)
    }
  }, [open])

  useEffect(() => {
    if (!open) {
      seen.current = false
      return
    }
    const popup = list.current
    const option = popup?.querySelector<HTMLElement>('[aria-selected="true"]')
    if (!popup || !option) return
    // Only the list scrolls, never the page. It opens with the picked strain in the middle.
    const [outer, inner] = [popup.getBoundingClientRect(), option.getBoundingClientRect()]
    if (query === null && !seen.current) popup.scrollTop += inner.top - outer.top - outer.height / 2 + inner.height / 2
    else if (inner.top < outer.top + 44) popup.scrollTop += inner.top - outer.top - 44
    else if (inner.bottom > outer.bottom - 8) popup.scrollTop += inner.bottom - outer.bottom + 8
    seen.current = true
  }, [open, active, query])

  // A form that needs an answer asks for it in the field itself.
  useEffect(() => {
    const form = input.current?.form
    if (!scripted || !required || !form) return
    const check = (event: SubmitEvent) => {
      if (form.querySelector<HTMLInputElement>(`input[type=hidden][name="${name}"]`)?.value) return
      event.preventDefault()
      event.stopPropagation()
      setMissing(true)
      input.current?.focus()
    }
    form.addEventListener('submit', check, { capture: true })
    return () => form.removeEventListener('submit', check, { capture: true })
  }, [scripted, required, name])

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!open) show()
      else if (matches.length > 0) setActive((active + (event.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length)
    } else if (event.key === 'Enter' && open) pick(matches[active])
    else if (event.key === 'Escape' && open) close()
    else return
    event.preventDefault()
  }

  /** The nickname that made it a match, when the name alone does not show why. */
  const nickname = ({ name: full, aliases }: StrainChoice) => {
    const needle = normalise(query ?? '')
    return searching && !normalise(full).includes(needle) ? aliases.find((alias) => normalise(alias).includes(needle)) : undefined
  }

  if (!scripted) {
    const named = [...new Set(choices.map(({ group }) => group ?? ''))]
    const options = (group: string) =>
      choices
        .filter((choice) => (choice.group ?? '') === group)
        .map((choice) => (
          <option key={choice.id} value={choice.id}>
            {choice.name}
          </option>
        ))
    return (
      <div className={`${styles.field} ${className}`} data-field="">
        <label htmlFor={`${id}-field`} data-quiet={quiet || undefined}>
          {label}
        </label>
        <div className={styles.box}>
          <select id={`${id}-field`} name={name} required={required} defaultValue={current ?? ''}>
            {(!current || onClear) && <option value="">{placeholder}</option>}
            {named.map((group) => (group ? <optgroup key={group} label={group}>{options(group)}</optgroup> : <Fragment key="">{options('')}</Fragment>))}
          </select>
        </div>
      </div>
    )
  }

  return (
    <div className={`${styles.field} ${className}`} data-field="">
      <label htmlFor={`${id}-field`} data-quiet={quiet || undefined}>
        {label}
      </label>
      {name && <input type="hidden" name={name} value={current ?? ''} />}
      <div className={styles.box} ref={box} data-open={open || undefined}>
        {picked && !open ? (
          <Bloom strain={picked} width={64} eager />
        ) : (
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="8.5" cy="8.5" r="6" />
            <path d="m13 13 5 5" />
          </svg>
        )}
        <input
          ref={input}
          id={`${id}-field`}
          type="text"
          role="combobox"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="done"
          placeholder={placeholder}
          aria-expanded={open}
          aria-controls={open ? `${id}-list` : undefined}
          aria-autocomplete="list"
          aria-activedescendant={open && matches[active] ? `${id}-${matches[active].id}` : undefined}
          aria-required={required || undefined}
          aria-invalid={missing || undefined}
          aria-describedby={missing ? `${id}-missing` : undefined}
          value={query ?? (picked ? shortName(picked.name) : '')}
          onFocus={(event) => event.currentTarget.select()}
          onClick={() => !open && show()}
          onBlur={close}
          onKeyDown={onKeyDown}
          onChange={(event) => {
            setQuery(event.target.value)
            show(0)
          }}
        />
        {picked && onClear && !open && (
          <button type="button" aria-label={`Remove ${picked.name}`} onClick={onClear}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="m5 5 10 10M15 5 5 15" />
            </svg>
          </button>
        )}
      </div>
      {missing && (
        <p id={`${id}-missing`} className={styles.missing} role="alert">
          Pick a strain first.
        </p>
      )}
      <p className={styles.count} role="status">
        {open && searching && (matches.length === 1 ? 'One strain' : `${matches.length} strains`)}
      </p>
      {open && (
        // The field keeps the focus while the list is used.
        <div
          ref={list}
          className={styles.list}
          popover="manual"
          id={`${id}-list`}
          role={matches.length > 0 ? 'listbox' : undefined}
          aria-label={matches.length > 0 ? label : undefined}
          onMouseDown={(event) => event.preventDefault()}
        >
          {matches.length === 0 && <p>No strain by that name. Try fewer letters.</p>}
          {groups.map(({ name: group, from, items }) => (
            <div key={group || from} role={group ? 'group' : 'presentation'} aria-labelledby={group ? `${id}-g${from}` : undefined}>
              {group && (
                <p id={`${id}-g${from}`} className={styles.group}>
                  {group}
                </p>
              )}
              {items.map((choice, i) => (
                <div
                  key={choice.id}
                  id={`${id}-${choice.id}`}
                  role="option"
                  className={styles.option}
                  aria-selected={from + i === active}
                  data-picked={choice.id === current || undefined}
                  onPointerMove={() => from + i !== active && setActive(from + i)}
                  onClick={() => pick(choice)}
                >
                  <Bloom strain={choice} width={64} />
                  <span>{choice.name}</span>
                  {searching && <small>{[nickname(choice) && `also ${nickname(choice)}`, choice.note].filter(Boolean).join(', ')}</small>}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
