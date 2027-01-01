'use client'

import { animate, motion, useMotionValue, useTransform } from 'framer-motion'
import { useEffect } from 'react'
import type { Confidence } from '@/lib/types'
import { arc, arcPath, arcPoint } from './camera'
import styles from './Map.module.scss'

interface Props {
  from: { x: number; y: number }
  to: { x: number; y: number }
  confidence: Confidence
  /** `web` is the thin net of crosses in the background, `lead` a route the story is about, `night` one of many on the dark map. */
  tone?: 'lead' | 'web' | 'night'
  /** Seconds before the line starts to grow, or null to show it whole. */
  delay: number | null
  /** No source for it has been opened yet. */
  faint?: boolean
}

/** One parent-to-offspring line on a map. It grows from the parent, with a seed at its tip; disputed links are dashed. */
export default function Route({ from, to, confidence, tone = 'lead', delay, faint }: Props) {
  const drawn = useMotionValue(delay === null ? 1 : 0)
  const curve = arc(from, to)
  const d = useTransform(drawn, (t) => arcPath(curve, t))
  const tip = useTransform(drawn, (t) => {
    const { x, y } = arcPoint(curve, t)
    return `translate(${x.toFixed(2)} ${y.toFixed(2)})`
  })
  const tipOpacity = useTransform(drawn, [0, 0.02, 0.94, 1], [0, 1, 1, 0])

  useEffect(() => {
    if (delay === null) return drawn.set(1)
    const run = animate(drawn, 1, { duration: tone === 'web' ? 1.7 : 1.3, delay, ease: [0.4, 0, 0.2, 1] })
    return () => run.stop()
  }, [delay, drawn, tone])

  return (
    <g className={tone === 'web' ? styles.web : styles.route} data-tone={tone} data-disputed={confidence === 'disputed' || undefined} data-faint={faint || undefined}>
      {tone !== 'web' && <motion.path className={styles.casing} d={d} />}
      <motion.path className={styles.line} d={d} />
      {delay !== null && (
        <motion.g transform={tip} style={{ opacity: tipOpacity }}>
          <circle className={styles.seed} r={tone === 'lead' ? 5 : 2.5} />
        </motion.g>
      )}
    </g>
  )
}
