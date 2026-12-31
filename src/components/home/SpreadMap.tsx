'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { MAP_HEIGHT, MAP_WIDTH } from '@/lib/mapSize'
import styles from './SpreadMap.module.scss'

type Arc = [number, number, number, number]

/** A curve that lifts away from the straight line, higher for longer trips. */
const curve = ([x1, y1, x2, y2]: Arc) => {
  const lift = Math.hypot(x2 - x1, y2 - y1) * 0.28
  return `M${x1} ${y1}Q${Math.round((x1 + x2) / 2)} ${Math.round((y1 + y2) / 2 - lift)} ${x2} ${y2}`
}

export default function SpreadMap({ land, arcs, origins }: { land: string; arcs: Arc[]; origins: [number, number][] }) {
  const still = useReducedMotion()
  return (
    <svg className={styles.map} viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} role="img" aria-label="World map. Lines join the home of each parent to the place its offspring was bred.">
      <path className={styles.land} d={land} />
      {arcs.map((arc, index) => (
        <motion.path
          key={index}
          className={styles.arc}
          d={curve(arc)}
          initial={still ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.8, delay: (index % 24) * 0.07, ease: [0.4, 0, 0.2, 1] }}
        />
      ))}
      {origins.map(([x, y], index) => (
        <circle key={index} cx={Math.round(x)} cy={Math.round(y)} r={4.5} />
      ))}
    </svg>
  )
}
