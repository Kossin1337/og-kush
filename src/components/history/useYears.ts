import { useCallback, useEffect, useState } from 'react'
import type { YearStep } from '@/lib/years'

/** Long enough to read the names of everyone who starts in that year. It counts from the moment they can be seen. */
const BEAT = 550
const PER_NAME = 190
const MOST_NAMES = 7
/** A map that never says it has arrived must not stop the years. */
const PATIENCE = 4000

/**
 * Walks through the years. Step n shows the strains of steps 0 to n; the last step, one past the end, is the finished
 * picture. That is also what the server sends, so the map is complete without JavaScript and without motion.
 */
export function useYears(steps: YearStep[]) {
  const end = steps.length
  const [at, setAt] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
  /** The step whose strains stand in bloom before the reader. The map tells. */
  const [seen, setSeen] = useState<number | null>(null)
  const step = Math.min(at ?? end, end)
  const running = playing && step < end
  const starting = steps[step]?.ids.length ?? 0
  const arrived = at === null || step >= end || seen === step

  const move = (to: number | null) => {
    if (to === at) return
    setSeen(null)
    setAt(to)
  }

  useEffect(() => {
    if (arrived) return
    const timer = setTimeout(() => setSeen(step), PATIENCE)
    return () => clearTimeout(timer)
  }, [arrived, step])

  useEffect(() => {
    if (!running || !arrived) return
    const timer = setTimeout(
      () => {
        setSeen(null)
        setAt(step + 1)
      },
      BEAT + PER_NAME * Math.min(MOST_NAMES, starting),
    )
    return () => clearTimeout(timer)
  }, [running, arrived, step, starting])

  return {
    step,
    end,
    running,
    /** False until the years have been moved once. Until then nothing should draw itself in. */
    live: at !== null,
    now: steps[step] ?? null,
    /** The strains of this step are lit and in the picture, so they can be named. */
    arrived,
    arrive: useCallback((at: number) => setSeen(at), []),
    play: () => {
      if (step >= end) move(0)
      setPlaying(true)
    },
    restart: () => {
      move(0)
      setPlaying(true)
    },
    pause: () => setPlaying(false),
    /** Without an argument: to the finished picture. */
    go: (to?: number) => {
      setPlaying(false)
      move(to ?? null)
    },
  }
}
