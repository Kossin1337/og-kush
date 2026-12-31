import timelineJson from '@data/timeline.json'
import { describe, expect, it } from 'vitest'
import { arc, arcPath, fit, flight } from '@/components/history/camera'
import { lineage } from '@/lib/data'
import type { TimelineEvent } from '@/lib/eras'
import { clusterPoints, placeLabels } from '@/lib/spread'
import { detailedLandPath, thinPath } from '@/lib/worldMap'

const timeline = timelineJson as unknown as TimelineEvent[]

describe('timeline data', () => {
  it('is sourced, unique, in order, and names only strains in the tree', () => {
    const ids = new Set(lineage.nodes.map(({ id }) => id))
    expect(new Set(timeline.map(({ id }) => id)).size).toBe(timeline.length)
    expect(timeline.filter(({ sources }) => sources.length === 0).map(({ id }) => id)).toEqual([])
    expect(timeline.flatMap(({ strainIds }) => strainIds.filter((id) => !ids.has(id)))).toEqual([])
    const years = timeline.flatMap(({ year }) => year ?? [])
    expect(years).toEqual([...years].sort((a, b) => a - b))
  })
})

describe('clusterPoints', () => {
  const points = [
    { id: 'a', x: 0, y: 0 },
    { id: 'b', x: 4, y: 0 },
    { id: 'c', x: 100, y: 0 },
  ]
  it('joins near points and reports how far apart they are', () => {
    const clusters = clusterPoints(points, 10)
    expect(clusters.map(({ ids }) => ids)).toEqual([['a', 'b'], ['c']])
    expect(clusters[0]).toMatchObject({ x: 2, extent: 4 })
    expect(clusters[1]?.extent).toBe(0)
  })
  it('leaves no two clusters closer than the distance', () => {
    const many = Array.from({ length: 150 }, (_, i) => ({ id: `${i}`, x: (i * 37) % 211, y: (i * 53) % 97 }))
    const clusters = clusterPoints(many, 20)
    expect(clusters.flatMap(({ ids }) => ids)).toHaveLength(150)
    const near = clusters.flatMap((a, i) => clusters.slice(i + 1).filter((b) => Math.hypot(a.x - b.x, a.y - b.y) < 20))
    expect(near).toEqual([])
  })
})

describe('placeLabels', () => {
  const frame = { x: 0, y: 0, width: 300, height: 200 }
  const at = (id: string, x: number, y: number) => ({ id, x, y, radius: 5, width: 60, height: 20 })
  it('puts a label right of its pin, or left when there is no room', () => {
    const boxes = placeLabels([at('a', 50, 50), at('b', 280, 150)], frame)
    expect(boxes.get('a')!.x).toBeGreaterThan(50)
    expect(boxes.get('b')!.x + 60).toBeLessThan(280)
  })
  it('never covers another pin', () => {
    const boxes = placeLabels([at('a', 50, 50)], frame, [{ id: 'other', x: 80, y: 50, radius: 5 }])
    expect(boxes.get('a')!.x).toBeLessThan(50)
  })
  it('leaves a label out when nothing is free', () => {
    expect(placeLabels([at('a', 20, 10)], { x: 0, y: 0, width: 40, height: 20 }).size).toBe(0)
  })
})

describe('camera', () => {
  const size = { width: 1000, height: 600 }
  it('centres a box in its frame', () => {
    const view = fit({ x: 100, y: 100, width: 100, height: 50 }, { x: 0, y: 0, ...size }, 100)
    expect(view.k).toBe(10)
    expect(150 * view.k + view.x).toBe(500)
    expect(125 * view.k + view.y).toBe(300)
  })
  it('flies from the first view to the last and zooms out on the way', () => {
    const from = { k: 8, x: 0, y: 0 }
    const to = { k: 8, x: -6000, y: -500 }
    const { at, length } = flight(from, to, size)
    expect(at(0)).toEqual(from)
    expect(at(1)).toEqual(to)
    expect(at(0.0001).k).toBeCloseTo(8, 1)
    expect(at(0.9999).x).toBeCloseTo(-6000, -1)
    expect(at(0.5).k).toBeLessThan(4)
    expect(length).toBeGreaterThan(0)
  })
  it('handles a pure zoom', () => {
    const view = flight({ k: 1, x: 0, y: 0 }, { k: 4, x: -1500, y: -900 }, size).at(0.5)
    expect(view.k).toBeCloseTo(2)
  })
  it('ends an arc on its target', () => {
    expect(arcPath(arc({ x: 0, y: 0 }, { x: 10, y: 0 }))).toMatch(/10\.00 0\.00$/)
  })
})

describe('land outline', () => {
  it('drops close points and rings below the frame', () => {
    expect(thinPath('M0,0L0.1,0L5,0L5,5L0,5ZM0,90L5,90L5,95L0,95Z', 1, 50)).toBe('M0 0l5 0 0 5-5 0z')
  })
  it('stays small enough to send', () => {
    expect(detailedLandPath().length).toBeLessThan(400_000)
  })
})
