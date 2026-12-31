/** Small seeded random generator (mulberry32). No Math.random in this folder: layouts must be repeatable. */
export type Rng = () => number

export function createRng(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** FNV-1a. Turns a string into a 32-bit seed. */
export function hashString(text: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

export const between = (rng: Rng, min: number, max: number): number => min + (max - min) * rng()

/** Roughly normal, mean 0, about -1..1. */
export const spread = (rng: Rng): number => (rng() + rng() + rng()) / 1.5 - 1

export const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))
