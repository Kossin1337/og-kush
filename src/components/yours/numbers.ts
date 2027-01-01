/** An amount as people write it: as few digits as it has, three decimals at most. */
export const amountText = (value: number) => String(Math.round(value * 1000) / 1000)

export const withUnit = (value: number, unit: 'percent' | 'mgg') =>
  unit === 'percent' ? `${amountText(value)}%` : `${amountText(value)} mg/g`

/** Sliders give small amounts more room: half the way is a quarter of the end. */
const SLIDE = { percent: 4, mgg: 40 } as const
export const SLIDE_STEPS = 200

export const toSlide = (value: number, unit: keyof typeof SLIDE) =>
  Math.round(SLIDE_STEPS * Math.sqrt(Math.min(1, value / SLIDE[unit])))

export function fromSlide(step: number, unit: keyof typeof SLIDE): number {
  const value = SLIDE[unit] * (step / SLIDE_STEPS) ** 2
  // Two useful digits, so that nobody gets 0.5184.
  const digits = 10 ** Math.max(0, 1 - Math.floor(Math.log10(Math.max(value, 0.01))))
  return Math.round(value * digits) / digits
}
