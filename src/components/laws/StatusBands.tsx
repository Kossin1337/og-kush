import Link from 'next/link'
import type { CSSProperties } from 'react'
import { type LawPlace, lawHref, STATUS, STATUSES } from '@/lib/laws'
import styles from './StatusBands.module.scss'

/** Every place as a name on the colour of its law. */
export default function StatusBands({ places, small }: { places: Pick<LawPlace, 'id' | 'name' | 'status'>[]; small?: boolean }) {
  return (
    <div className={styles.bands} data-small={small || undefined}>
      {STATUSES.map((status) => {
        const list = places.filter((place) => place.status === status)
        const { label, means, color, ink } = STATUS[status]
        if (list.length === 0) return null
        return (
          <section key={status} style={{ '--color': color, '--ink': ink } as CSSProperties}>
            <div>
              <h3>{label}</h3>
              <p>{means}</p>
            </div>
            <ul>
              {list.map(({ id, name }) => (
                <li key={id}>
                  <Link href={lawHref(id)}>{name}</Link>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
