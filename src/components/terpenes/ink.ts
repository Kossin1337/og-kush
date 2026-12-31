const INKS = ['#0b3b1e', '#f8fcf5'] as const

const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

export const contrast = (a: string, b: string): number => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light! + 0.05) / (dark! + 0.05)
}

/** The site's dark or light ink, whichever is easier to see on `background`. For drawings, not for small text. */
export const inkOn = (background: string): string =>
  contrast(background, INKS[0]) >= contrast(background, INKS[1]) ? INKS[0] : INKS[1]

const TEXT_INKS = ['#06301a', '#f7fcf2'] as const
const AA = 4.6

const blend = (from: string, to: string, amount: number): string =>
  `#${[1, 3, 5]
    .map((i) => {
      const [a, b] = [from, to].map((hex) => parseInt(hex.slice(i, i + 2), 16)) as [number, number]
      return Math.round(a + (b - a) * amount).toString(16).padStart(2, '0')
    })
    .join('')}`

export interface Field {
  background: string
  ink: string
  /** Which way the ink goes, for styles that differ on dark and light fields. */
  tone: 'dark' | 'light'
}

/** A terpene colour as a surface for text: the colour itself, moved just far enough that small text on it passes AA. */
export function fieldOf(color: string): Field {
  const [dark, light] = TEXT_INKS
  const tone = contrast(color, dark) >= contrast(color, light) ? 'dark' : 'light'
  const ink = tone === 'dark' ? dark : light
  let background = color
  for (let step = 0.02; contrast(background, ink) < AA; step += 0.02) {
    background = blend(color, tone === 'dark' ? '#ffffff' : '#000000', step)
  }
  return { background, ink, tone }
}
