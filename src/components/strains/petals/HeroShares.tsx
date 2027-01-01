'use client'

import Link from 'next/link'
import type { CSSProperties } from 'react'
import { terpeneColor } from '@/lib/terpeneColors'
import { shortPercent } from '../percent'
import { usePetals } from './PetalFall'
import styles from './HeroShares.module.scss'

interface Listed {
  id: string
  name: string
  share: number | null
  hasPage: boolean
}

const SHOWN = 3

/** The leading terpenes in type as big as their share. Pointing at one brings its petals forward in the bloom. */
export default function HeroShares({ listed }: { listed: Listed[] }) {
  const { focus } = usePetals()
  const rest = listed.length - SHOWN
  return (
    <div className={styles.shares} onPointerLeave={() => focus(null)}>
      <ol>
        {listed.slice(0, SHOWN).map(({ id, name, share, hasPage }, index) => {
          const inside = (
            <>
              <b style={share === null ? undefined : ({ '--share': Math.sqrt(share) } as CSSProperties)}>
                {share === null ? index + 1 : shortPercent(share)}
              </b>
              <i style={{ color: terpeneColor(id) }} data-ring={share === null ? '' : undefined} />
              <span>{name}</span>
            </>
          )
          return (
            <li
              key={id}
              onPointerEnter={(event) => event.pointerType === 'mouse' && focus(id)}
              onFocus={() => focus(id)}
              onBlur={() => focus(null)}
            >
              {hasPage ? <Link href={`/terpenes/${id}`}>{inside}</Link> : <div>{inside}</div>}
            </li>
          )
        })}
      </ol>
      {rest > 0 && (
        <p>
          <a href="#terpenes">{rest === 1 ? 'And one more' : `And ${rest} more`}</a>
        </p>
      )}
    </div>
  )
}
