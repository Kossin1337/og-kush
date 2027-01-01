'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { useId, useMemo, useRef, useState } from 'react'
import { useCrossing } from '@/components/research/useCrossing'
import { pretendTrials, stackTrials } from '../chance'
import styles from './ChanceSimulator.module.scss'

export interface RealStudy {
  people: number
  label: string
}

const misledAt = (people: number) => stackTrials(pretendTrials(people)).filter(({ big }) => big).length
const stepId = (people: number) => `chance-${people}`

/** Forty useless trials. As the reader scrolls from a small study to a large one, chance loses its room. */
export default function ChanceSimulator({ studies }: { studies: RealStudy[] }) {
  const root = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const slider = useId()
  const first = studies[0]?.people ?? 12
  const at = useCrossing(root, '[data-step]', '', 55)
  const step = studies.find(({ people }) => stepId(people) === at)?.people ?? first
  // The slider holds until the reader scrolls on to another study.
  const [own, setOwn] = useState<{ step: number; people: number } | null>(null)
  const people = own?.step === step ? own.people : step
  const dots = useMemo(() => stackTrials(pretendTrials(people)), [people])
  const misled = dots.filter(({ big }) => big).length

  return (
    <div ref={root} className={styles.run}>
      <div className={styles.picture}>
        <div className={styles.plot} aria-hidden="true">
          <span className={styles.zone} />
          {dots.map(({ left, level, big }, index) => (
            <motion.span
              key={index}
              className={styles.dot}
              data-big={big || undefined}
              initial={false}
              animate={{ left: `${left}%`, bottom: `calc(${level} * var(--dot))` }}
              transition={{ duration: reduceMotion ? 0 : 0.7, ease: [0.5, 0, 0.1, 1], delay: reduceMotion ? 0 : (index % 8) * 0.03 }}
            />
          ))}
        </div>
        <div className={styles.axis} aria-hidden="true">
          <span>First group looks better</span>
          <span>No gap</span>
          <span>Second group looks better</span>
        </div>
        <label htmlFor={slider} className={styles.slider}>
          <span>
            <output htmlFor={slider}>{people}</output> people in each group, a clear-looking gap in <b>{misled} of 40</b>
          </span>
          <input
            id={slider}
            type="range"
            min={5}
            max={150}
            value={people}
            onChange={(event) => setOwn({ step, people: Number(event.target.value) })}
          />
        </label>
      </div>
      <ol className={styles.steps}>
        <li data-step id="chance-start" data-now={at === null || at === 'chance-start' || undefined}>
          <h3>Picture a substance that does nothing</h3>
          <p>
            We simulate 40 trials of it. Each dot is one trial that compares two groups, so any gap between the groups is
            pure chance. Square dots show a gap that looks clear: half a standard deviation or more. The usual test for a result
            is stricter. It lets about one useless trial in twenty through, whatever the size.
          </p>
          <p>
            The three trials named below are here for their size only. In each of them, people were compared with
            themselves. That leaves less to chance than the two separate groups we simulate.
          </p>
        </li>
        {studies.map((study) => (
          <li key={study.people} id={stepId(study.people)} data-step data-now={at === stepId(study.people) || undefined}>
            <h3>{study.people} people in each group</h3>
            <p>
              That is as many as got the treatment in {study.label}. {misledAt(study.people)} of the 40 useless trials show a
              clear-looking gap.
            </p>
          </li>
        ))}
        <li data-step id="chance-end" data-now={at === 'chance-end' || undefined}>
          <h3>Try your own</h3>
          <p>
            Move the slider. These are simulated numbers, not study data.
          </p>
        </li>
      </ol>
    </div>
  )
}
