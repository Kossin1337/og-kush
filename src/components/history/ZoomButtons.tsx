import styles from './ZoomButtons.module.scss'

interface Props {
  all: string
  onZoom: (factor: number) => void
  onAll: () => void
  /** Under the drawing instead of on top of it. */
  below?: boolean
}

export default function ZoomButtons({ all, onZoom, onAll, below }: Props) {
  return (
    <div className={below ? styles.below : styles.over}>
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
