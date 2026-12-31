import { textWidth, type Box } from '@/lib/spread'
import styles from './Map.module.scss'

const LINE = 19
const PAD = 12

/** Room a tag needs. */
export const tagSize = (lines: string[]) => ({
  width: Math.max(...lines.map((line) => textWidth(line, 14.4))) + PAD * 2,
  height: lines.length * LINE + 8,
})

/** A small signpost on a map. `box` is relative to the pin. */
export default function MapTag({ lines, box, titled }: { lines: string[]; box: Box; titled?: boolean }) {
  return (
    <g>
      <rect className={styles.tag} x={box.x} y={box.y} width={box.width} height={box.height} rx={13} />
      {lines.map((line, i) => (
        <text
          key={line}
          className={`${styles.tagText} ${titled && i === 0 ? styles.tagTitle : ''}`}
          x={box.x + PAD}
          y={box.y + 4 + LINE * (i + 0.74)}
        >
          {line}
        </text>
      ))}
    </g>
  )
}
