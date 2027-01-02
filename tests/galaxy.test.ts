import { describe, expect, it } from 'vitest'
import atlas from '@/components/galaxy/atlas.json'
import { WORD_BOXES } from '@/components/galaxy/words'
import { strains, terpenes } from '@/lib/data'
import {
  buildGalaxy,
  HOME_DISTANCE,
  NEIGHBOURS,
  orderOverlap,
  orderWeights,
  SPACING,
  strainTowards,
  upright,
  wanders,
} from '@/lib/galaxy'
import { similarity } from '@/lib/similarity'
import { leadCounts, toRow } from '@/lib/strainFilters'

const galaxy = buildGalaxy(strains, terpenes, WORD_BOXES)
const placed = galaxy.strains
const find = (id: string) => placed.findIndex((strain) => strain.id === id)

/** Place and size as seen from home. */
const seen = ([x, y, z]: readonly [number, number, number]) => {
  const scale = HOME_DISTANCE / (HOME_DISTANCE - z)
  return { x: x * scale, y: y * scale, scale }
}
const apart = (a: number, b: number) => {
  const [p, q] = [seen(placed[a]!.position), seen(placed[b]!.position)]
  return Math.hypot(p.x - q.x, p.y - q.y)
}

describe('galaxy', () => {
  it('holds every strain once and always in the same place', () => {
    expect(placed.map(({ id }) => id)).toEqual(strains.map(({ id }) => id))
    expect(placed.flatMap(({ position }) => position).every(Number.isFinite)).toBe(true)
    expect(buildGalaxy(strains, terpenes, WORD_BOXES)).toEqual(galaxy)
  })

  it('is the layout the site shows; run "yarn test -u" after a change in the data', async () => {
    const short = (_: string, value: unknown) => (typeof value === 'number' ? Number(value.toFixed(4)) : value)
    await expect(`${JSON.stringify(galaxy, short)}\n`).toMatchFileSnapshot('../src/components/galaxy/layout.json')
  })

  it('lets no bloom cover another', () => {
    placed.forEach((a, i) =>
      placed.slice(i + 1).forEach((b) => {
        const [p, q] = [seen(a.position), seen(b.position)]
        const room = (SPACING * (p.scale + q.scale)) / 2
        expect(Math.hypot(p.x - q.x, p.y - q.y), `${a.id} and ${b.id}`).toBeGreaterThan(room - 0.02)
      }),
    )
  })

  it('lets no bloom cover a name, and lets every name stand at its own blooms', () => {
    galaxy.regions.forEach((region, index) => {
      for (const [word, upright] of [
        [region.word, false],
        [region.tall, true],
      ] as const) {
        const gaps = placed.map(({ position, region: own }) => {
          const { x, y, scale } = seen(position)
          const [left, up] = upright ? [y, -x] : [x, y]
          const far = Math.hypot(
            Math.max(0, Math.abs(left - word.x) - word.width / 2),
            Math.max(0, Math.abs(up - word.y) - word.height / 2),
          )
          return { own: own === index, gap: far - scale, scale }
        })
        expect(Math.min(...gaps.map(({ gap }) => gap)), region.name).toBeGreaterThan(0)
        // Nor does one get there by leaning with the pointer and floating. Only ocimene has no wider gap near its bloom.
        const nearest = Math.min(...gaps.map(({ gap, scale }) => gap - wanders(scale)))
        expect(nearest, region.name).toBeGreaterThan(region.id === 'ocimene' ? -0.3 : -0.05)
        // Large names lead to a whole field. A small one has to stand at the very bloom it is about.
        if (region.count < 4)
          expect(Math.min(...gaps.filter(({ own }) => own).map(({ gap }) => gap)), region.name).toBeLessThan(1.1)
      }
    })
  })

  it('puts strains with alike terpenes closer together than others', () => {
    const pairs = placed.flatMap((_, i) =>
      placed.slice(i + 1).flatMap((__, offset) => {
        const j = i + 1 + offset
        const { score } = similarity(strains[i]!, strains[j]!)
        return score === null ? [] : [{ score, far: apart(i, j) }]
      }),
    )
    const mean = (list: typeof pairs) => list.reduce((sum, { far }) => sum + far, 0) / list.length
    const band = (low: number, high: number) => mean(pairs.filter(({ score }) => score >= low && score < high))
    expect(band(0.85, 1.01)).toBeLessThan(band(0.7, 0.85))
    expect(band(0.7, 0.85)).toBeLessThan(band(0.5, 0.7))
    expect(band(0.5, 0.7)).toBeLessThan(band(0.3, 0.5))
    expect(band(0.3, 0.5)).toBeLessThan(band(0, 0.3))
  })

  it('brings strains with more samples nearer and keeps those without amounts at the back', () => {
    const known = [...placed].sort((a, b) => b.position[2] - a.position[2])
    const samples = known.map(({ kind, samples }) => (kind === 'measured' ? (samples ?? 0) : -1))
    expect(samples).toEqual([...samples].sort((a, b) => b - a))
  })

  it('keeps every name clear of the others, on both the wide and the upright map', () => {
    for (const { regions } of [galaxy, upright(galaxy)]) {
      regions.forEach(({ word: a }, i) =>
        regions.slice(i + 1).forEach(({ word: b }) => {
          const beside = Math.abs(a.x - b.x) >= (a.width + b.width) / 2
          const above = Math.abs(a.y - b.y) >= (a.height + b.height) / 2
          expect(beside || above).toBe(true)
        }),
      )
    }
  })

  it('shows the same overlap as the rest of the site, nearest first', () => {
    for (const [i, { near }] of placed.entries()) {
      expect(near).toHaveLength(NEIGHBOURS)
      expect(near.some(({ index }) => index === i)).toBe(false)
      for (const { index, score } of near) {
        if (score !== null) expect(score).toBe(similarity(strains[i]!, strains[index]!).score)
      }
      const distances = near.map(({ distance }) => distance)
      expect(distances).toEqual([...distances].sort((a, b) => a - b))
    }
  })

  it('never gives a percentage to a strain without amounts', () => {
    for (const { kind, near, terpenes: listed } of placed) {
      if (kind === 'measured') continue
      expect(near.every(({ score, label }) => score === null && !label.includes('%'))).toBe(true)
      expect(listed.every(({ share }) => share === null)).toBe(true)
    }
  })

  it('counts every strain in the region of its leading terpene', () => {
    expect(galaxy.regions.reduce((sum, { count }) => sum + count, 0)).toBe(placed.length)
    expect(galaxy.regions[placed[find('og-kush')]!.region]!.id).toBe('myrcene')
    // As on the list of strains, a pinene without a stated form is not counted as alpha-pinene.
    for (const { id, count } of leadCounts(strains.map((strain) => toRow(strain, terpenes)))) {
      expect(galaxy.regions.find((region) => region.id === id)?.count, id).toBe(count)
    }
  })

  it('has a picture for every strain and a drawn name for every region', () => {
    expect([...atlas.blooms.ids].sort()).toEqual(placed.map(({ id }) => id).sort())
    expect(Object.keys(WORD_BOXES)).toEqual(expect.arrayContaining(galaxy.regions.map(({ id }) => id)))
  })

  it('does not share its address with a strain', () => {
    expect(strains.some(({ id }) => id === 'galaxy')).toBe(false)
  })
})

describe('orders of terpenes', () => {
  it('compares lists by place, with all forms of pinene as one', () => {
    const order = orderWeights(['myrcene', 'alpha-pinene', 'beta-pinene', 'limonene', 'linalool'])
    expect([...order]).toEqual([
      ['myrcene', 1 / 2],
      ['pinene', 1 / 3],
      ['limonene', 1 / 6],
    ])
    expect(orderOverlap(order, orderWeights(['myrcene', 'pinene', 'limonene']))).toBeCloseTo(1)
    expect(orderOverlap(order, orderWeights(['terpinolene']))).toBe(0)
  })
})

describe('strainTowards', () => {
  const at = (x: number, y: number) => ({ position: [x, y, 0] as [number, number, number] })
  const field = [at(0, 0), at(3, 0), at(6, 0.2), at(2, 3), at(0, -4)]

  it('takes the nearest strain straight ahead', () => {
    expect(strainTowards(field, 0, [1, 0])).toBe(1)
    expect(strainTowards(field, 1, [1, 0])).toBe(2)
    expect(strainTowards(field, 0, [0, 1])).toBe(3)
    expect(strainTowards(field, 0, [0, -1])).toBe(4)
  })

  it('stays put at the edge and skips strains that are filtered out', () => {
    expect(strainTowards(field, 2, [1, 0])).toBeNull()
    expect(strainTowards(field, 0, [1, 0], (index) => index !== 1)).toBe(2)
  })

  it('reaches every strain of the galaxy with the arrow keys', () => {
    const reached = new Set([0])
    for (const from of reached) {
      for (const way of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        const next = strainTowards(placed, from, way)
        if (next !== null) reached.add(next)
      }
    }
    expect(reached.size).toBe(placed.length)
  })
})
