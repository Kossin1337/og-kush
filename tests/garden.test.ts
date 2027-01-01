import { describe, expect, it } from 'vitest'
import { lineage } from '@/lib/data'
import { nameTags, plantOut } from '@/lib/garden'
import { project } from '@/lib/worldMap'

const homes = lineage.nodes.flatMap(({ id, origin }) => {
  const at = origin?.lat != null && origin.lon != null ? project(origin.lon, origin.lat) : null
  return at ? [{ id, x: at[0], y: at[1], r: 9 }] : []
})

describe('plantOut', () => {
  const garden = plantOut(homes)

  it('leaves room for every strain on the map', () => {
    for (const a of homes)
      for (const b of homes) {
        if (a.id >= b.id) continue
        const [p, q] = [garden.get(a.id)!, garden.get(b.id)!]
        expect(Math.hypot(p.x - q.x, p.y - q.y)).toBeGreaterThan((a.r + b.r) * 0.93)
      }
  })

  it('leaves a strain that has its home to itself where it is', () => {
    const malawi = homes.find(({ id }) => id === 'malawi-gold')!
    expect(garden.get('malawi-gold')!.x).toBeCloseTo(malawi.x, 0)
  })

  it('keeps walls free', () => {
    const wall = { x: 0, y: 50, width: 60, height: 50 }
    const spot = plantOut([{ id: 'a', x: 50, y: 70, r: 5 }], { walls: [wall] }).get('a')!
    expect(spot.x - 5 >= 60 || spot.y + 5 <= 50).toBe(true)
  })
})

describe('nameTags', () => {
  const frame = { x: 0, y: 0, width: 600, height: 400 }
  const crowd = Array.from({ length: 7 }, (_, i) => ({ id: `s${i}`, x: 300 + i * 12, y: 200, r: 10, width: 120, height: 36, must: true }))

  it('shows every name that has to be shown, and none over another', () => {
    const boxes = [...nameTags(crowd, crowd, { frame }).values()]
    expect(boxes).toHaveLength(7)
    boxes.forEach((a, i) =>
      boxes.slice(i + 1).forEach((b) => {
        expect(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y).toBe(true)
      }),
    )
  })

  it('leaves out an optional name without room', () => {
    const optional = crowd.map((tag) => ({ ...tag, must: false }))
    expect(nameTags(optional, crowd, { frame }).size).toBeLessThan(7)
  })
})
