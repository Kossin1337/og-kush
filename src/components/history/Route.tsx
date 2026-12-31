'use client'

import { animate, motion, useMotionValue, useTransform } from 'framer-motion'
import { useEffect } from 'react'
import type { Confidence } from '@/lib/types'
import { arc, arcPath } from './camera'
import styles from './Map.module.scss'

interface Props {
  from: { x: number; y: number }
  to: { x: number; y: number }
  confidence: Confidence
  /** Quieter, for routes that belong to an earlier moment. */
  faint?: boolean
  /** Seconds before the line starts to grow, or null to show it whole. */
  delay: number | null
}

/** One parent-to-offspring line on a map. It grows from the parent; disputed links are dashed. */
export default function Route({ from, to, confidence, faint, delay }: Props) {
  const drawn = useMotionValue(delay === null ? 1 : 0)
  const curve = arc(from, to)
  const d = useTransform(drawn, (t) => arcPath(curve, t))

  useEffect(() => {
    if (delay === null) return
    const run = animate(drawn, 1, { duration: 1.1, delay, ease: [0.4, 0, 0.2, 1] })
    return () => run.stop()
  }, [delay, drawn])

  return (
    <g className={faint ? styles.routeFaint : styles.route} data-disputed={confidence === 'disputed' || undefined}>
      <motion.path className={styles.casing} d={d} />
      <motion.path className={styles.line} d={d} />
    </g>
  )
}
