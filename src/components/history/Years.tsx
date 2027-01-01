import { animate } from 'framer-motion'
import { useEffect, useRef, type CSSProperties, type KeyboardEvent } from 'react'
import { STRETCHES, stretchOf, timeLine, type YearStep } from '@/lib/years'
import type { useYears } from './useYears'
import { useStill } from './useStill'
import styles from './Years.module.scss'

interface Props {
  years: ReturnType<typeof useYears>
  steps: YearStep[]
  nameOf: (id: string) => string
  /** The map shows one family instead of the years. Only the time line stays, to go back. */
  away: boolean
  onPlay: () => void
}

const NAMES = 4
/** The slider counts in hundredths of a stretch. */
const FINE = 100
const LENGTH = STRETCHES.length * FINE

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
      duration: 0.6,
      ease: 'easeOut',
      onUpdate: (value) => {
        if (text.current) text.current.textContent = String(Math.round(value))
      },
    })
    return () => run.stop()
  }, [year, still])
  return <span ref={text}>{year}</span>
}

/** The years of the map on one line: play, and a slider whose stretches are the eras. Above it the year, and who starts in it. */
export default function Years({ years, steps, nameOf, away, onPlay }: Props) {
  const { step, end, running, now, arrived, play, pause, go } = years
  /** The map shows everyone. */
  const whole = away || step >= end
  /** Beside a strain's card there is no room for the word. */
  const worded = whole && !away
  const places = timeLine(steps)
  const names = now ? now.ids.map(nameOf) : []
  const said = names.length > NAMES ? `${names.slice(0, NAMES - 1).join(', ')} and ${names.length - NAMES + 1} more` : names.join(', ')
  const at = now && !away ? places[step]! : STRETCHES.length
  const stretch = now && !away ? stretchOf(now.year) : -1
  const inYears = now && !away

  const goTo = (value: number) => {
    if (value >= LENGTH) return go()
    const wanted = value / FINE
    go(places.reduce((best, place, i) => (Math.abs(place - wanted) < Math.abs(places[best]! - wanted) ? i : best), 0))
  }
  const onKeyDown = (event: KeyboardEvent) => {
    const from = away ? end : step
    const first = (i: number) => steps.findIndex(({ year }) => stretchOf(year) >= i)
    const here = stretch < 0 ? STRETCHES.length : stretch
    const to: Record<string, number> = {
      ArrowRight: from + 1,
      ArrowUp: from + 1,
      ArrowLeft: from - 1,
      ArrowDown: from - 1,
      Home: 0,
      End: end,
      PageUp: here + 1 >= STRETCHES.length ? end : first(here + 1),
      PageDown: first(Math.max(0, here - 1)),
    }
    const next = to[event.key]
    if (next === undefined) return
    event.preventDefault()
    if (next >= end) go()
    else go(Math.max(0, next))
  }

  return (
    <div className={styles.years} data-away={away || undefined}>
      {!away && (
        <div className={styles.said}>
          {now && (
            <p className={styles.year} data-words={now.year === null || undefined}>
              {now.year === null ? 'No date' : <Count year={now.year} />}
            </p>
          )}
          {/* No name before its bloom is open in the picture. */}
          <p className={styles.names} data-waiting={!arrived || undefined}>
            {now && now.year !== null && <span>{STRETCHES[stretch]!.name}</span>}
            {now ? arrived && <b key={step}>{said}</b> : `${steps.reduce((sum, { ids }) => sum + ids.length, 0)} names have a known home. Pick one.`}
          </p>
        </div>
      )}
      <div className={styles.bar}>
        <button type="button" onClick={running && !away ? pause : whole ? onPlay : play} aria-label={running && !away ? 'Pause' : 'Play the years'} data-whole={worded || undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {running && !away ? <path d="M8 5v14M16 5v14" /> : <path d="M8 5l11 7-11 7z" fill="currentcolor" />}
          </svg>
          {worded && <span>Play the years</span>}
        </button>
        <div className={styles.track} style={{ '--at': at / STRETCHES.length } as CSSProperties}>
          <ol aria-hidden="true">
            {STRETCHES.map(({ name }, i) => (
              <li key={name} data-past={i + 0.5 <= at || undefined} data-on={i === stretch || undefined}>
                <span>{name}</span>
              </li>
            ))}
          </ol>
          <input
            type="range"
            min={0}
            max={LENGTH}
            value={Math.round(at * FINE)}
            aria-label="Year"
            aria-valuetext={inYears ? `${STRETCHES[stretch]!.name}, ${now.year ?? 'without a date'}: ${said}` : 'All years'}
            onChange={(event) => goTo(Number(event.target.value))}
            onKeyDown={onKeyDown}
          />
        </div>
      </div>
    </div>
  )
}
