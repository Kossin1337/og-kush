import { type Part, partColor, UNLISTED } from './profile'

/**
 * The jar the bloom stands in, as two drawings: what is behind the bloom and what is in front of it.
 * The same ones are used on the page, on the poster and in the preview picture.
 */
export const GLASS = { width: 100, height: 118 }
/** The inside of the glass, as parts of the drawing: for the light and the blur behind it. */
export const GLASS_BODY = { left: 0.045, top: 0.135, width: 0.91, height: 0.845, round: 0.2 }
/** Where the middle of the bloom is, and how wide it may be next to the jar. */
export const GLASS_MIDDLE = { x: 0.5, y: 0.578 }
export const GLASS_ROOM = 0.9

const BODY =
  'M20 16H80C90 17 95.500 24 95.500 34V98C95.500 109 88.500 115.500 78 115.500H22C11.500 115.500 4.500 109 4.500 98V34C4.500 24 10 17 20 16Z'

const svg = (defs: string, drawing: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1180" viewBox="0 0 100 118"><defs>${defs}</defs>${drawing}</svg>`

const stops = (...list: [number, string, number][]) =>
  list.map(([at, color, opacity]) => `<stop offset="${at}" stop-color="${color}" stop-opacity="${opacity}"/>`).join('')

export const glassBehind = () =>
  svg(
    `<radialGradient id="lamp" cx=".5" cy=".6" r=".62">${stops([0, '#d6ff95', 1], [0.42, '#c4ff78', 0.8], [0.8, '#a5f06a', 0.3], [1, '#8fe05c', 0.14])}</radialGradient>` +
      `<linearGradient id="wall" x1="0" x2="1" y1="0" y2="0">${stops([0, '#12932a', 0.42], [0.07, '#12932a', 0.05], [0.5, '#ffffff', 0], [0.93, '#12932a', 0.05], [1, '#12932a', 0.42])}</linearGradient>` +
      `<linearGradient id="foot" x1="0" x2="0" y1="0" y2="1">${stops([0, '#32cd32', 0], [1, '#32cd32', 0.55])}</linearGradient>`,
    `<path d="${BODY}" fill="url(#lamp)"/><path d="${BODY}" fill="url(#wall)"/>` +
      `<path d="M5 92H95V98C95 109 88.500 115 78 115H22C11.500 115 5 109 5 98Z" fill="url(#foot)"/>` +
      // The far side of the opening.
      `<ellipse cx="50" cy="15.500" rx="33" ry="3.200" fill="#ffffff" fill-opacity=".35"/>`,
  )

export const glassInFront = () =>
  svg(
    `<linearGradient id="left" x1="0" x2="0" y1="0" y2="1">${stops([0, '#ffffff', 0.95], [0.55, '#ffffff', 0.5], [1, '#ffffff', 0.05])}</linearGradient>` +
      `<linearGradient id="lid" x1="0" x2="0" y1="0" y2="1">${stops([0, '#b6f76a', 1], [0.35, '#6fdf48', 1], [1, '#26a73a', 1])}</linearGradient>` +
      `<linearGradient id="neck" x1="0" x2="1" y1="0" y2="0">${stops([0, '#12932a', 0.5], [0.12, '#ffffff', 0.75], [0.3, '#ffffff', 0.2], [0.8, '#ffffff', 0.3], [0.93, '#ffffff', 0.8], [1, '#12932a', 0.5])}</linearGradient>`,
    // The wall, thick at the foot, with a bright inner edge.
    `<path d="${BODY}" fill="none" stroke="#0b6a24" stroke-opacity=".34" stroke-width=".7"/>` +
      `<path d="M21 17.800H79C88 18.600 93.700 25 93.700 34V98C93.700 108 87.500 113.700 78 113.700H22C12.500 113.700 6.300 108 6.300 98V34C6.300 25 12 18.600 21 17.800Z" fill="none" stroke="#ffffff" stroke-opacity=".85" stroke-width="1.100"/>` +
      `<path d="M11 104C15 110.500 20 111.500 27 111.500H73C80 111.500 85 110.500 89 104" fill="none" stroke="#ffffff" stroke-opacity=".75" stroke-width="1.500" stroke-linecap="round"/>` +
      // Windows mirrored in the glass.
      `<path d="M11.500 38C11.500 30 14 26 19 24.500C16.800 29 16.200 33 16.200 40V82C16.200 86 11.500 86 11.500 82Z" fill="url(#left)"/>` +
      `<path d="M88.300 50C89.800 50 90.300 51 90.300 53V92C90.300 95 88.300 95 88.300 92Z" fill="#ffffff" fill-opacity=".7"/>` +
      `<path d="M19.500 42V66" stroke="#ffffff" stroke-opacity=".5" stroke-width="1.100" stroke-linecap="round"/>` +
      // Neck and lid.
      `<rect x="15" y="10" width="70" height="7" rx="2.500" fill="url(#neck)"/>` +
      `<rect x="11.500" y="1" width="77" height="11" rx="4" fill="url(#lid)"/>` +
      `<path d="M16 3.800H62" stroke="#ffffff" stroke-opacity=".7" stroke-width="1.300" stroke-linecap="round"/>` +
      `<path d="M12.500 9.500H87.500" stroke="#06301a" stroke-opacity=".16" stroke-width=".7"/>`,
  )

/** Only the lines of the jar, for the place where its picture is about to be. */
export const glassOutline = () =>
  svg(
    '',
    `<g fill="none" stroke="#06301a" stroke-opacity=".3" stroke-width="1"><path d="${BODY}"/><path d="M15.500 12V16M84.500 12V16"/>` +
      `<rect x="11.500" y="1" width="77" height="11" rx="4"/><circle cx="50" cy="68" r="32" stroke-dasharray="4 3"/></g>`,
  )

/**
 * The light that falls through the jar onto the table in front of it, in the colours of the profile. Each ray is as wide
 * as its share, from the foot of the glass to the lower edge of the picture.
 */
export function glassLight(
  parts: readonly Part[],
  { width, height, foot, edge }: { width: number; height: number; foot: [number, number]; edge: [number, number] },
): string {
  const sum = parts.reduce((total, { share }) => total + share, 0) || 1
  const between = ([from, to]: [number, number], at: number) => (from + (to - from) * at).toFixed(1)
  let passed = 0
  const rays = parts.map(({ id, share }) => {
    const [start, end] = [passed / sum, (passed += share) / sum]
    return (
      `<path d="M${between(foot, start)} 0L${between(foot, end)} 0L${between(edge, end)} ${height}L${between(edge, start)} ${height}Z" ` +
      `fill="${id === UNLISTED ? '#ffffff' : partColor(id)}"/>`
    )
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${rays.join('')}</svg>`
}

export const glassSrc = (drawing: string) => `data:image/svg+xml,${encodeURIComponent(drawing)}`
