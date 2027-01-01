'use client'

import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { findPlaces, isState, type SlimPlace, STATUS } from '@/lib/laws'
import styles from './PlaceField.module.scss'

interface Props {
  places: SlimPlace[]
  onPick: (id: string) => void
}

let names: Promise<Record<string, string[]>> | null = null
const loadNames = () => (names ??= fetch('/laws/names.json').then((answer) => (answer.ok ? answer.json() : {})).catch(() => ({})))

/** Finds a country or a US state by its name, in many languages. */
export default function PlaceField({ places, onPick }: Props) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [spoken, setSpoken] = useState<Record<string, string[]>>({})
  const found = query.trim() ? findPlaces(places, query, spoken).slice(0, 7) : []
  const shown = open && query.trim() !== ''

  const pick = (place: SlimPlace | undefined) => {
    if (!place) return
    setQuery('')
    setOpen(false)
    input.current?.blur()
    onPick(place.id)
  }
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown') setActive((active + 1) % Math.max(1, found.length))
    else if (event.key === 'ArrowUp') setActive((active - 1 + found.length) % Math.max(1, found.length))
    else if (event.key === 'Enter') {
      // Fast fingers may be done before the names in other languages have arrived.
      if (found[active]) pick(found[active])
      else loadNames().then((names) => pick(findPlaces(places, query, names)[0]))
    }
    else if (event.key === 'Escape') setOpen(false)
    else return
    event.preventDefault()
  }

  return (
    <div className={styles.field}>
      <label htmlFor={id}>Find a country or a US state</label>
      <input
        ref={input}
        id={id}
        role="combobox"
        aria-expanded={shown}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={shown && found[active] ? `${id}-${found[active].id}` : undefined}
        autoComplete="off"
        placeholder="Try “Germany” or “Texas”"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setActive(0)
          setOpen(true)
        }}
        onFocus={() => {
          setOpen(true)
          loadNames().then(setSpoken)
        }}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      {shown && (
        <ul id={`${id}-list`} role="listbox" aria-label="Places">
          {found.map((place, i) => (
            <li
              key={place.id}
              id={`${id}-${place.id}`}
              role="option"
              aria-selected={i === active}
              onPointerDown={(event) => {
                // Before the field loses the focus and the list with it.
                event.preventDefault()
                pick(place)
              }}
              onPointerEnter={() => setActive(i)}
            >
              <i style={{ background: STATUS[place.status].color }} />
              <span>
                {place.name}
                {isState(place.id) && <small> US state</small>}
              </span>
              <small>{STATUS[place.status].label}</small>
            </li>
          ))}
          {found.length === 0 && <li role="status">No place with that name. Try another spelling.</li>}
        </ul>
      )}
    </div>
  )
}
