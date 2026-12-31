'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { useId, useMemo, useState } from 'react'
import { pretendTrials } from '../chance'
import styles from './ChanceSimulator.module.scss'

export interface RealStudy {
  people: number
  label: string
}

const LIMIT = 1.5
const BIG = 0.5
const BIN = 0.1

/** Stacks trials that land close together, so all 40 stay visible. */
function stack(gaps: number[]) {
  const height = new Map<number, number>()
  return gaps.map((gap) => {
    const shown = Math.max(-LIMIT, Math.min(LIMIT, gap))
    const bin = Math.round(shown / BIN)
    const level = height.get(bin) ?? 0
    height.set(bin, level + 1)
    return { left: ((bin * BIN + LIMIT) / (2 * LIMIT)) * 100, level, big: Math.abs(gap) >= BIG }
  })
}

export default function ChanceSimulator({ studies }: { studies: RealStudy[] }) {
  const [people, setPeople] = useState(studies[0]?.people ?? 12)
  const reduceMotion = useReducedMotion()
  const slider = useId()
  const dots = useMemo(() => stack(pretendTrials(people)), [people])
  const misled = dots.filter(({ big }) => big).length

  return (
    <div className={styles.simulator}>
      <p>
        Picture a substance that does nothing. We simulate 40 trials of it, each comparing two groups. Any gap between
        the groups is pure chance.
      </p>
      <div className={styles.controls}>
        <label htmlFor={slider}>
          People in each group: <output>{people}</output>
        </label>
        <input
          id={slider}
          type="range"
          min={5}
          max={150}
          value={people}
          onChange={(event) => setPeople(Number(event.target.value))}
        />
        <div className={styles.presets}>
          {studies.map((study) => (
            <button
              key={study.label}
              type="button"
              aria-pressed={people === study.people}
              onClick={() => setPeople(study.people)}
            >
              {study.people}, as in {study.label}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.plot} aria-hidden="true">
        <span className={styles.zone} />
        {dots.map(({ left, level, big }, index) => (
          <motion.span
            key={index}
            className={styles.dot}
            data-big={big || undefined}
            initial={false}
            animate={{ left: `${left}%`, bottom: `calc(${level} * var(--dot))` }}
            transition={{ duration: reduceMotion ? 0 : 0.35, ease: 'easeOut' }}
          />
        ))}
      </div>
      <div className={styles.axis} aria-hidden="true">
        <span>First group looks better</span>
        <span>No gap</span>
        <span>Second group looks better</span>
      </div>
      <p className={styles.result} aria-live="polite">
        With {people} people per group, <strong>{misled} of 40</strong> useless trials show a gap of half a standard
        deviation or more.
      </p>
      <p className={styles.note}>
        Simulated numbers, not study data. Real trials can be set up in smarter ways, for example by letting each person
        try every treatment. The trials named here are markers for size only.
      </p>
    </div>
  )
}
