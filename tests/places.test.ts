import { describe, expect, it } from 'vitest'
import { points, slim } from '@/app/history/data'
import { nameLines, placesOf, spreadOut } from '@/components/history/places'
import { plantTowards } from '@/lib/garden'

const places = placesOf(points, slim.nodes)

describe('places where many strains began', () => {
  it('finds the crowded ones, largest first, each strain in one of them at most', () => {
    expect(places.map(({ name }) => name.split(' and ')[0])).toEqual(['California', 'Amsterdam'])
    const ids = places.flatMap(({ ids }) => ids)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('opens them so that every bloom can be tapped and lies clear of the others, in every window', () => {
    for (const { ids } of places) {
      const members = points.filter(({ id }) => ids.includes(id))
      for (const room of [
        { x: 10, y: 132, width: 370, height: 628 },
        { x: 10, y: 132, width: 340, height: 440 },
        { x: 10, y: 148, width: 800, height: 940 },
        { x: 50, y: 140, width: 780, height: 460 },
      ]) {
        const { spots, r, cell, letters } = spreadOut(members, room, 9)
        expect(spots.size).toBe(ids.length)
        expect(r * 2).toBeGreaterThanOrEqual(43)
        const all = [...spots.values()]
        for (const [i, a] of all.entries()) {
          expect(a.x - r).toBeGreaterThanOrEqual(room.x - 1)
          expect(a.x + r).toBeLessThanOrEqual(room.x + room.width + 1)
          expect(a.y - r).toBeGreaterThanOrEqual(room.y - 15)
          expect(a.y + r).toBeLessThanOrEqual(room.y + room.height + 1)
          for (const b of all.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(r * 2)
        }
        if (letters) expect(cell.height).toBeGreaterThan(r * 2 + letters)
      }
    }
  })

  it('breaks a long name once, in the middle', () => {
    expect(nameLines('Haze', 60, 12)).toEqual(['Haze'])
    expect(nameLines('Strawberry Cough', 70, 12)).toEqual(['Strawberry', 'Cough'])
  })
})

describe('arrow keys on the map', () => {
  it('go to the nearest strain that lies that way', () => {
    const plants = [{ id: 'near', x: 10, y: 2 }, { id: 'aside', x: 6, y: 30 }, { id: 'far', x: 60, y: 0 }, { id: 'behind', x: -4, y: 0 }]
    expect(plantTowards(plants, { x: 0, y: 0 }, [1, 0])).toBe('near')
    expect(plantTowards(plants, { x: 0, y: 0 }, [0, 1])).toBe('near')
    expect(plantTowards(plants, { x: 60, y: 0 }, [1, 0])).toBeNull()
  })
})
