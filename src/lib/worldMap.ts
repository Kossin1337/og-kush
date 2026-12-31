import { geoGraticule, geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import land110 from 'world-atlas/land-110m.json'
import land50 from 'world-atlas/land-50m.json'
import { MAP_HEIGHT, MAP_WIDTH } from './mapSize'

export { MAP_HEIGHT, MAP_WIDTH }

const projection = geoNaturalEarth1().scale(185).translate([MAP_WIDTH / 2 - 20, 280])

const outline = (data: unknown) => {
  const topology = data as Topology<{ land: GeometryCollection }>
  return geoPath(projection)(feature(topology, topology.objects.land)) ?? ''
}

/** Coarse land outline for a map shown whole. */
export const landPath = outline(land110)

export const project = (lon: number, lat: number) => projection([lon, lat])

/**
 * Thins an absolute "M…L…Z" path: drops points closer than `tolerance`, rings below the frame (Antarctica)
 * and specks, then writes the rest as short relative coordinates.
 */
export function thinPath(path: string, tolerance: number, maxY = Infinity): string {
  const round = (n: number) => Math.round(n * 10)
  return path
    .split('M')
    .filter(Boolean)
    .map((ring) => {
      const points = ring
        .replace('Z', '')
        .split('L')
        .map((pair) => pair.split(',').map(Number) as [number, number])
      const kept: [number, number][] = []
      for (const point of points) {
        const last = kept.at(-1)
        if (!last || Math.hypot(point[0] - last[0], point[1] - last[1]) >= tolerance) kept.push(point)
      }
      if (kept.length < 4 || kept.every(([, y]) => y > maxY)) return ''
      let [x, y] = kept[0]!.map(round) as [number, number]
      const start = `M${x / 10} ${y / 10}l`
      const steps = kept.slice(1).map((point) => {
        const [nextX, nextY] = point.map(round) as [number, number]
        const step = `${(nextX - x) / 10} ${(nextY - y) / 10}`
        ;[x, y] = [nextX, nextY]
        return step
      })
      // "0.5 -0.2" and ".5-.2" draw the same line.
      return `${start}${steps.join(' ').replace(/\b0\./g, '.').replace(/ -/g, '-')}z`
    })
    .join('')
}

/** Grid of latitude and longitude, every 10 degrees. It gives inland places something to be read against. */
export const gridPath = () =>
  (geoPath(projection)(geoGraticule().step([10, 10]).extent([[-180, -60], [180, 84]])()) ?? '').replace(/\d+\.\d+/g, (n) => Number(n).toFixed(1))

/** Land outline detailed enough to zoom into a single coast. Large, so it is served once by /history/land.svg. */
export const detailedLandPath = () => thinPath(outline(land50), 0.25, MAP_HEIGHT)
