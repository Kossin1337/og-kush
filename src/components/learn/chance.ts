/** Repeatable pseudo-random numbers in [0, 1), so server and browser draw the same picture. */
function mulberry32(seed: number) {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Pretend trials of something that does nothing. Each compares two groups of `perGroup` people whose scores
 * vary normally, and returns the gap between the group averages, in standard deviations.
 */
export function pretendTrials(perGroup: number, trials = 40, seed = 7): number[] {
  const random = mulberry32(seed)
  const normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())
  const average = () => {
    let sum = 0
    for (let i = 0; i < perGroup; i += 1) sum += normal()
    return sum / perGroup
  }
  // Rounded, because trigonometry can differ in the last digits between machines.
  return Array.from({ length: trials }, () => Math.round((average() - average()) * 1000) / 1000)
}

const LIMIT = 1.5
const BIG = 0.5
const BIN = 0.1

/** Stacks trials that land close together, so all of them stay visible. `left` is a percentage. */
export function stackTrials(gaps: number[]) {
  const height = new Map<number, number>()
  return gaps.map((gap) => {
    const shown = Math.max(-LIMIT, Math.min(LIMIT, gap))
    const bin = Math.round(shown / BIN)
    const level = height.get(bin) ?? 0
    height.set(bin, level + 1)
    return { left: ((bin * BIN + LIMIT) / (2 * LIMIT)) * 100, level, big: Math.abs(gap) >= BIG }
  })
}
