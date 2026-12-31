import { terpeneName } from '@/lib/data'
import type { TerpeneWeights } from '@/lib/strainTerpenes'
import { terpeneColor } from '@/lib/terpeneColors'
import styles from './TerpeneBar.module.scss'

/** Measured profiles get proportional segments; ranked ones get equal, separated dots. */
export default function TerpeneBar({ data }: { data: TerpeneWeights | null }) {
  if (!data) return <p className={styles.none}>No sourced terpene data yet</p>
  const label = data.weights.map(({ id }) => terpeneName(id)).join(', ')
  return (
    <div className={data.ranked ? styles.ranked : styles.bar} role="img" aria-label={`Terpenes, highest first: ${label}`}>
      {data.weights.map(({ id, weight }) => (
        <span key={id} style={{ background: terpeneColor(id), flexGrow: data.ranked ? undefined : weight }} />
      ))}
    </div>
  )
}
