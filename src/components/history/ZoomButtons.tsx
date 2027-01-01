import type { ReactNode } from 'react'
import styles from './ZoomButtons.module.scss'

interface Props {
  all: ReactNode
  onZoom: (factor: number) => void
  onAll: () => void
  /** Under the drawing instead of on top of it. */
  below?: boolean
  /** In the right corner of large screens instead of the left. */
  right?: boolean
}

export default function ZoomButtons({ all, onZoom, onAll, below, right }: Props) {
  return (
    <div className={below ? styles.below : styles.over} data-right={right || undefined}>
      <button type="button" aria-label="Zoom in" onClick={() => onZoom(1.8)}>
        +
      </button>
      <button type="button" aria-label="Zoom out" onClick={() => onZoom(1 / 1.8)}>
        &minus;
      </button>
      <button type="button" onClick={onAll}>
        {all}
      </button>
    </div>
  )
}
