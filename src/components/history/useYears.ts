import { useEffect, useState } from 'react'
import type { YearStep } from '@/lib/years'

const SLOWEST = 1100
const QUICKEST = 560
const WHOLE = 15000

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

  useEffect(() => {
    if (!running) return
    const beat = Math.min(SLOWEST, Math.max(QUICKEST, WHOLE / end))
    const timer = setTimeout(() => setAt(step + 1), beat)
    return () => clearTimeout(timer)
  }, [running, step, end])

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
