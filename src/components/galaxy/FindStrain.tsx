'use client'

import { type KeyboardEvent, useId, useState } from 'react'
import { type SearchableStrain, searchStrains } from '@/lib/search'
import styles from './FindStrain.module.scss'

const SHOWN = 5

/** A search field whose answers are places in the galaxy. */
export default function FindStrain({
  strains,
  onPick,
}: {
  strains: SearchableStrain[]
  onPick: (index: number) => void
}) {
  const id = useId()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(false)
  const matches = query.trim() ? searchStrains(strains, query).slice(0, SHOWN) : []
  const listed = open && matches.length > 0

  const pick = (strain: SearchableStrain | undefined) => {
    if (!strain) return
    setQuery('')
    setOpen(false)
    onPick(strains.indexOf(strain))
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const step = event.key === 'ArrowDown' ? 1 : -1
      if (matches.length > 0) setActive((active + step + matches.length) % matches.length)
    } else if (event.key === 'Escape' && query) setQuery('')
    else return
    event.preventDefault()
  }

  return (
    <form
      className={styles.form}
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        pick(matches[active])
      }}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setOpen(false)}
    >
      <label htmlFor={`${id}-field`}>Fly to a strain</label>
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="8.5" cy="8.5" r="6" />
        <path d="m13 13 5 5" />
      </svg>
      <input
        id={`${id}-field`}
        type="search"
        role="combobox"
        autoComplete="off"
        placeholder="Fly to a strain"
        aria-expanded={listed}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={listed ? `${id}-${active}` : undefined}
        value={query}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        onChange={(event) => {
          setQuery(event.target.value)
          setActive(0)
          setOpen(true)
        }}
      />
      <ul id={`${id}-list`} role="listbox" aria-label="Strains" hidden={!listed}>
        {matches.map((strain, index) => (
          <li
            key={strain.id}
            id={`${id}-${index}`}
            role="option"
            aria-selected={index === active}
            onPointerMove={() => setActive(index)}
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => pick(strain)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- small, already compressed */}
            <img src={`/blooms/${strain.id}.webp`} alt="" width={44} height={44} />
            {strain.name}
          </li>
        ))}
      </ul>
      <p role="status" className={styles.none}>
        {open && query.trim() && matches.length === 0 && 'No strain with that name yet.'}
      </p>
    </form>
  )
}
