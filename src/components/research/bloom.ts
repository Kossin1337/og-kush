/** Turning by the golden angle packs marks evenly, the way a flower head packs its seeds. */
const GOLDEN = Math.PI * (3 - Math.sqrt(5))

/** Distance between neighbouring marks, with a mark 1 wide. */
export const SPACING = 0.62

/** Centre of the mark at `index`, counted from the middle outwards. Rounded, so server and browser agree. */
export function seedAt(index: number): [number, number] {
  const radius = SPACING * Math.sqrt(index + 0.35)
  const angle = index * GOLDEN
  return [Math.cos(angle) * radius, Math.sin(angle) * radius].map((n) => Math.round(n * 1000) / 1000) as [number, number]
}

/** Radius of a bloom with `count` marks. */
export const bloomRadius = (count: number): number => SPACING * Math.sqrt(Math.max(count, 1)) + 0.55
