import { terpeneColor } from '@/lib/terpeneColors'
import { ROOT, TILT } from '../strains/petals/fit'
import { buildTerpeneCells } from '../three/terpeneMapping'

const YAW = 0.5

const shade = (hex: string, amount: number): string => {
  const to = amount < 0 ? 0 : 255
  return `#${[1, 3, 5]
    .map((i) => {
      const value = parseInt(hex.slice(i, i + 2), 16)
      return Math.round(value + (to - value) * Math.abs(amount))
        .toString(16)
        .padStart(2, '0')
    })
    .join('')}`
}

/** The bloom as a flat drawing, for places without WebGL: the same petals in the same places, seen from the front. */
export function drawnBloom(shares: readonly { id: string; share: number }[], size = 600): string {
  const cells = buildTerpeneCells(shares.map(({ id, share }) => ({ id, weight: share })))
  const project = ([x, y, z]: readonly [number, number, number], r: number) => {
    const [turnedX, turnedZ] = [x * Math.cos(YAW) + z * Math.sin(YAW), z * Math.cos(YAW) - x * Math.sin(YAW)]
    return {
      x: turnedX * r,
      y: -(y * Math.cos(TILT) - turnedZ * Math.sin(TILT)) * r,
      z: y * Math.sin(TILT) + turnedZ * Math.cos(TILT),
    }
  }
  const petals = cells
    .map(({ id, direction, length, width }) => ({
      color: terpeneColor(id),
      width,
      from: project(direction, ROOT),
      to: project(direction, ROOT + length - width / 2),
    }))
    .filter(({ from }) => from.z > -0.45)
    .sort((a, b) => a.from.z - b.from.z)
  const reach = Math.max(1, ...petals.map(({ to, width }) => Math.hypot(to.x, to.y) + width / 2)) * 1.02
  const n = (value: number) => value.toFixed(3)
  const line = (x1: number, y1: number, x2: number, y2: number, width: number, color: string) =>
    `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${color}" stroke-width="${n(width)}"/>`
  const drawn = petals.map(({ color, width, from, to }) => {
    // The light stands at the top left. Petals on the far side are darker.
    const light = Math.max(-0.45, Math.min(0.1, (from.z - 0.55) * 0.42 - (from.x + from.y) * 0.07))
    const [dx, dy] = [to.x - from.x, to.y - from.y]
    const body = shade(color, light)
    return (
      line(from.x, from.y, to.x, to.y, width * 1.08, shade(color, -0.55)) +
      line(from.x + dx * 0.12, from.y + dy * 0.12, to.x, to.y, width * 0.86, body) +
      line(
        from.x + dx * 0.55 - width * 0.13,
        from.y + dy * 0.55 - width * 0.16,
        to.x - width * 0.13,
        to.y - width * 0.16,
        width * 0.26,
        shade(body, 0.34),
      )
    )
  })
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${[-reach, -reach, 2 * reach, 2 * reach].map(n).join(' ')}">` +
    `<circle r="0.97" fill="#0b3b1e"/><g stroke-linecap="round">${drawn.join('')}</g></svg>`
  )
}

export const drawnBloomSrc = (shares: readonly { id: string; share: number }[], size?: number) =>
  `data:image/svg+xml,${encodeURIComponent(drawnBloom(shares, size))}`
