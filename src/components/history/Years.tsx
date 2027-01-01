import { animate } from 'framer-motion'
import { useEffect, useRef, type CSSProperties } from 'react'
import type { YearStep } from '@/lib/years'
import type { useYears } from './useYears'
import { useStill } from './useStill'
import styles from './Years.module.scss'

interface Props {
  years: ReturnType<typeof useYears>
  steps: YearStep[]
  /** Said when all lights are on. */
  title: string
  nameOf: (id: string) => string
}

const NAMES = 4

/** The running year. It counts up to the next one instead of jumping. */
function Count({ year }: { year: number }) {
  const still = useStill()
  const text = useRef<HTMLSpanElement>(null)
  const last = useRef(year)
  useEffect(() => {
    const from = last.current
    last.current = year
    if (still || from === year || !text.current) return
    const run = animate(from, year, {
      duration: 0.4,
      ease: 'easeOut',
      onUpdate: (value) => {
        if (text.current) text.current.textContent = String(Math.round(value))
      },
    })
    return () => run.stop()
  }, [year, still])
  return <span ref={text}>{year}</span>
}

/** Plays the map through the years: the year, who starts in it, and a slider to go there by hand. */
export default function Years({ years, steps, title, nameOf }: Props) {
  const { step, end, running, now, play, pause, go } = years
  const lit = steps.slice(0, step + 1).reduce((sum, { ids }) => sum + ids.length, 0)
  const names = now ? now.ids.map(nameOf) : []
  const said = names.length > NAMES ? `${names.slice(0, NAMES - 1).join(', ')} and ${names.length - NAMES + 1} more` : names.join(', ')
  const year = now ? (now.year ?? 'No date') : title
  return (
    <div className={styles.years}>
      <p className={styles.year} data-words={typeof year === 'string' || undefined}>
        {typeof year === 'number' ? <Count year={year} /> : year}
      </p>
      <p className={styles.names}>{now ? said : `${lit} strains. Pick a bloom to open one.`}</p>
      <div className={styles.controls}>
        <button type="button" onClick={running ? pause : play}>
          {running ? 'Pause' : step >= end ? 'Play the years' : 'Go on'}
        </button>
        <input
          type="range"
          min={0}
          max={end}
          value={step}
          aria-label="Year"
          aria-valuetext={now ? `${year}: ${said}` : `${title}, all ${lit} strains`}
          style={{ '--at': `${(step / Math.max(1, end)) * 100}%` } as CSSProperties}
          onChange={(event) => go(Number(event.target.value))}
        />
      </div>
    </div>
  )
}
