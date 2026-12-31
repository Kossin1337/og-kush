import { matchesTerpene, type Segment } from '@/lib/strainFilters'
import { percentText } from '@/lib/strainTerpenes'
import { terpeneColor } from '@/lib/terpeneColors'
import styles from './TerpeneBar.module.scss'

interface Props {
  /** Highest first. A segment without a share comes from a source that gave only an order. */
  segments: Segment[]
  /** Terpene to pull to the left edge, so its length can be compared down a list. */
  focus?: string
}

/** Measured profiles are a proportional bar. Rankings are open rings of equal size: order, no amounts. */
export default function TerpeneBar({ segments, focus = '' }: Props) {
  if (segments.length === 0) return <p className={styles.none}>No sourced terpene data yet</p>
  const inFocus = (id: string) => !focus || matchesTerpene(id, focus)
  const measured = segments.every(({ share }) => share !== null)
  const label = segments.map(({ name, share }) => (share === null ? name : `${name} ${percentText(share)}`)).join(', ')

  if (!measured) {
    return (
      <div className={styles.rings} role="img" aria-label={`Order only, amounts unknown: ${label}`}>
        {segments.map(({ id, name }, index) => (
          <span
            key={id}
            data-tip={`${name}, place ${index + 1}`}
            data-muted={inFocus(id) ? undefined : ''}
            style={{ borderColor: terpeneColor(id) }}
          />
        ))}
      </div>
    )
  }

  const order = [...segments.filter(({ id }) => inFocus(id)), ...segments.filter(({ id }) => !inFocus(id))]
  const start = new Map<string, number>()
  order.reduce((left, { id, share }) => {
    start.set(id, left)
    return left + (share ?? 0)
  }, 0)

  return (
    <div className={styles.bar} role="img" aria-label={`Measured shares: ${label}`}>
      {/* Kept in data order; only the position changes, so a new focus slides instead of jumping. */}
      {segments.map(({ id, name, share }) => (
        <span
          key={id}
          data-tip={`${name} ${percentText(share ?? 0)}`}
          data-muted={inFocus(id) ? undefined : ''}
          data-end={(start.get(id) ?? 0) > 0.6 ? '' : undefined}
          style={{
            left: `${(start.get(id) ?? 0) * 100}%`,
            width: `calc(${(share ?? 0) * 100}% - 2px)`,
            background: terpeneColor(id),
          }}
        />
      ))}
    </div>
  )
}
