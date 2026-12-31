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

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const first = matches[0]
    router.push(first ? `/strains/${first.id}` : '/strains')
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} role="search">
      <label htmlFor={inputId}>Find a strain</label>
      <div className={styles.row}>
        <input
          id={inputId}
          type="search"
          autoComplete="off"
          placeholder="Sour Diesel"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button type="submit">Search</button>
      </div>
      <div aria-live="polite">
        {query.trim() && matches.length === 0 && (
          <p className={styles.empty}>
            No strain called &ldquo;{query}&rdquo; yet. <Link href="/strains">See all strains</Link>
          </p>
        )}
        {matches.length > 0 && (
          <ul className={styles.matches}>
            {matches.map(({ id, name }) => (
              <li key={id}>
                <Link href={`/strains/${id}`}>{name}</Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </form>
  )
}
