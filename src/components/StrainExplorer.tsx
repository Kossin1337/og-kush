'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { terpeneName } from '@/lib/data'
import { searchStrains } from '@/lib/search'
import { terpeneWeights } from '@/lib/strainTerpenes'
import type { Strain } from '@/lib/types'
import TerpeneBar from './TerpeneBar'
import styles from './StrainExplorer.module.scss'

export default function StrainExplorer({ strains }: { strains: Strain[] }) {
  const [query, setQuery] = useState('')
  const [lead, setLead] = useState('')

  const rows = useMemo(() => strains.map((strain) => ({ ...strain, data: terpeneWeights(strain) })), [strains])
  const leads = useMemo(
    () => [...new Set(rows.flatMap(({ data }) => data?.weights[0]?.id ?? []))].sort(),
    [rows],
  )
  const visible = searchStrains(rows, query).filter(({ data }) => !lead || data?.weights[0]?.id === lead)

  return (
    <>
      <div className={styles.controls}>
        <label>
          Name
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <label>
          Leading terpene
          <select value={lead} onChange={(event) => setLead(event.target.value)}>
            <option value="">Any</option>
            {leads.map((id) => (
              <option key={id} value={id}>
                {terpeneName(id)}
              </option>
            ))}
          </select>
        </label>
        <p aria-live="polite">
          {visible.length} of {strains.length} strains
        </p>
      </div>
      {visible.length === 0 ? (
        <p>Nothing matches. Clear the name or choose another terpene.</p>
      ) : (
        <ul className={styles.list}>
          {visible.map(({ id, name, data }) => (
            <li key={id}>
              <Link href={`/strains/${id}`}>{name}</Link>
              <TerpeneBar data={data} />
              <span className={styles.lead}>{data?.weights[0] ? terpeneName(data.weights[0].id) : ''}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
