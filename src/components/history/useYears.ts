import { useEffect, useState } from 'react'
import type { YearStep } from '@/lib/years'

/** Long enough to read the names of everyone who starts in that year. */
const BEAT = 850
const PER_NAME = 210
const MOST_NAMES = 7

/**
 * Walks through the years. Step n shows the strains of steps 0 to n; the last step, one past the end, is the finished
 * picture. That is also what the server sends, so the map is complete without JavaScript and without motion.
 */
export function useYears(steps: YearStep[]) {
  const end = steps.length
  const [at, setAt] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
  const step = Math.min(at ?? end, end)
  const running = playing && step < end
  const starting = steps[step]?.ids.length ?? 0

  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => setAt(step + 1), BEAT + PER_NAME * Math.min(MOST_NAMES, starting))
    return () => clearTimeout(timer)
  }, [running, step, starting])

  return {
    step,
    end,
    running,
    /** False until the years have been moved once. Until then nothing should draw itself in. */
    live: at !== null,
    now: steps[step] ?? null,
    play: () => {
      if (step >= end) setAt(0)
      setPlaying(true)
    },
    restart: () => {
      setAt(0)
      setPlaying(true)
    },
    pause: () => setPlaying(false),
    /** Without an argument: to the finished picture. */
    go: (to?: number) => {
      setPlaying(false)
      setAt(to ?? null)
    },
  }
}
