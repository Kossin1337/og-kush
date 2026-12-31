'use client'

import { motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import { useState } from 'react'
import { terpeneColor } from '@/lib/terpeneColors'
import TerpeneStage from '../TerpeneStage'
import styles from './Specimens.module.scss'

interface Specimen {
  id: string
  name: string
  unit: string
  n: number | null
  weights: { id: string; weight: number }[]
  names: Record<string, string>
}

export default function Specimens({ items }: { items: Specimen[] }) {
  const [index, setIndex] = useState(0)
  const reduceMotion = useReducedMotion()
  const current = items[index]
  if (!current) return null
  // One scale for all four, so bars can be compared from strain to strain.
  const max = Math.max(...items.flatMap(({ weights }) => weights.map(({ weight }) => weight)))

  return (
    <div className={styles.specimens}>
      <div className={styles.picker} role="group" aria-label="Choose a strain">
        {items.map(({ id, name }, i) => (
          <button key={id} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>
            {name}
          </button>
        ))}
      </div>
      <TerpeneStage key={current.id} className={styles.form} seed={current.id} weights={current.weights} ranked={false} />
      <div>
        <ul className={styles.amounts}>
          {current.weights.map(({ id, weight }) => (
            <li key={id}>
              <span>{current.names[id]}</span>
              <span className={styles.track}>
                <motion.span
                  layout={false}
                  style={{ background: terpeneColor(id) }}
                  initial={false}
                  animate={{ width: `${(weight / max) * 100}%` }}
                  transition={reduceMotion ? { duration: 0 } : { duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
                />
              </span>
              <span className={styles.value}>{weight}</span>
            </li>
          ))}
        </ul>
        <p>
          {current.unit}
          {current.n && `, average of ${current.n} samples from one study`}. Another grower&rsquo;s {current.name} may test
          differently.
        </p>
        <Link href={`/strains/${current.id}`}>See {current.name} in full</Link>
      </div>
    </div>
  )
}
