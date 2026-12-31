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
