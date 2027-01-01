import { terpeneColor } from '@/lib/terpeneColors'
import { contrast } from '../terpenes/ink'

/** The words on a stage, whatever light falls on it. */
export const STAGE_INK = '#06301a'
/** What the darkest corner of a stage keeps against those words, like the lime stage in _tokens.scss. */
const ENOUGH = 4.9

type Lch = [lightness: number, chroma: number, hue: number]

const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const gamma = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)

/** Through OKLCH, where a colour can get lighter without going pale or changing its hue. */
function toLch(hex: string): Lch {
  const [r, g, b] = [1, 3, 5].map((i) => linear(parseInt(hex.slice(i, i + 2), 16) / 255)) as [number, number, number]
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const x = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(x, y), Math.atan2(y, x)]
}

/** The hex colour, less colourful where a screen cannot show it. */
function toHex([lightness, chroma, hue]: Lch): string {
  for (let c = chroma; ; c = Math.max(0, c - 0.005)) {
    const [x, y] = [c * Math.cos(hue), c * Math.sin(hue)]
    const l = (lightness + 0.3963377774 * x + 0.2158037573 * y) ** 3
    const m = (lightness - 0.1055613458 * x - 0.0638541728 * y) ** 3
    const s = (lightness - 0.0894841775 * x - 1.291485548 * y) ** 3
    const rgb = [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ]
    if (c === 0 || rgb.every((v) => v > -0.0005 && v < 1.0005))
      return `#${rgb
        .map((v) => Math.round(255 * gamma(Math.min(1, Math.max(0, v)))).toString(16).padStart(2, '0'))
        .join('')}`
  }
}

/** Steps between two lights, enough to show no edge. */
const STEPS = 12
/** How much brighter it is where two lights meet, because they add up there. */
const MEETING = 0.11

/** Halfway between two lights and everything between, as a colour at `t` from 0 to 1. */
function between(a: string, b: string, t: number): string {
  const [from, to] = [toLch(a), toLch(b)]
  const eased = t * t * (3 - 2 * t)
  const mix = (x: number, y: number) => x + (y - x) * eased
  const [green, blue] = [Math.cos, Math.sin].map((axis) => mix(from[1] * axis(from[2]), to[1] * axis(to[2]))) as [number, number]
  const lift = MEETING * Math.sin(Math.PI * t) ** 2
  return toHex([Math.min(0.97, mix(from[0], to[0]) + lift), Math.hypot(green, blue), Math.atan2(blue, green)])
}

/** The stops of a stage whose lights stand side by side. */
export function litStage(shades: string[]): string {
  const at = (place: number) => `${((place / shades.length) * 100).toFixed(1)}%`
  return shades
    .flatMap((shade, seat) => {
      const next = shades[seat + 1]
      const steps = next && next !== shade ? STEPS : 1
      return Array.from({ length: steps }, (_, step) => {
        const color = step === 0 || !next ? shade : between(shade, next, step / steps)
        return `${color} ${at(seat + 0.5 + step / steps)}`
      })
    })
    .join(', ')
}

export interface Light {
  /** Under the lamp. */
  glow: string
  /** Away from it. Dark words still pass AA here. */
  shade: string
}

/** A terpene as light on a stage: its hue, as deep as dark words allow. */
export function lightOf(terpene: string): Light {
  const [lightness, chroma, hue] = toLch(terpeneColor(terpene))
  const strong = chroma * 1.15
  let shade = lightness
  while (contrast(toHex([shade, strong, hue]), STAGE_INK) < ENOUGH) shade += 0.005
  return { shade: toHex([shade, strong, hue]), glow: toHex([Math.min(0.95, shade + 0.15), chroma, hue]) }
}
