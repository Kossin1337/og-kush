'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useId, useState, type FormEvent } from 'react'
import { searchStrains, type SearchableStrain } from '@/lib/search'
import styles from './StrainSearch.module.scss'

export default function StrainSearch({ strains }: { strains: SearchableStrain[] }) {
  const router = useRouter()
  const inputId = useId()
  const [query, setQuery] = useState('')
  const matches = query.trim() ? searchStrains(strains, query).slice(0, 5) : []

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    // Read the field itself: on a slow phone it can be filled in before React is listening.
    const typed = String(new FormData(event.currentTarget).get('q') ?? '').trim()
    const first = typed ? searchStrains(strains, typed)[0] : undefined
    router.push(first ? `/strains/${first.id}` : `/strains?q=${encodeURIComponent(typed)}`)
  }

  return (
    <form className={styles.form} action="/strains" onSubmit={onSubmit} role="search">
      <label htmlFor={inputId}>Find a strain</label>
      <div className={styles.row}>
        <input
          id={inputId}
          type="search"
          name="q"
          autoComplete="off"
          placeholder="Search 112 strains"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button type="submit">Search</button>
      </div>
      <div aria-live="polite" className={styles.results}>
        {query.trim() && matches.length === 0 && (
          <p className={styles.empty}>
            No strain called &ldquo;{query}&rdquo; yet. <Link href="/strains">See all strains</Link>
          </p>
        )}
        {matches.length > 0 && (
          <ul className={styles.matches}>
            {matches.map(({ id, name }) => (
              <li key={id}>
                <Link href={`/strains/${id}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- small, already compressed */}
                  <img src={`/blooms/${id}.webp`} alt="" width={44} height={44} />
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </form>
  )
}
