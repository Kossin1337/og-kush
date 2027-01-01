import { existsSync } from 'node:fs'
import { Box3, Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { buildSmell, isSmell, SMELLS } from '@/components/three/smells'
import { OPEN_FROM, ringSize } from '@/components/three/smells/opening'
import { strains } from '@/lib/data'
import { terpeneWeights } from '@/lib/strainTerpenes'

describe('smells inside the open rings', () => {
  it('has an object and a picture for every smell in the data (rerun scripts/blooms/smells.mjs if not)', () => {
    const words = [...new Set(strains.flatMap(({ aromas }) => aromas ?? []))]
    expect(words.filter((word) => !isSmell(word))).toEqual([])
    expect(SMELLS.filter((word) => !existsSync(`public/smells/${word}.webp`))).toEqual([])
  })
  it('builds every object in one size, without broken corners', () => {
    for (const word of SMELLS) {
      const body = buildSmell(word)
      const points = body.getAttribute('position')
      expect([...points.array].every(Number.isFinite), word).toBe(true)
      expect(body.getAttribute('color').count, word).toBe(points.count)
      const size = new Box3().setFromBufferAttribute(points as never).getSize(new Vector3())
      expect(Math.max(size.x, size.y, size.z), word).toBeLessThanOrEqual(2.01)
      expect(Math.max(size.x, size.y, size.z), word).toBeGreaterThan(0.9)
    }
  })
  it('shows a smell only where a source names it, and never in a measured bloom', () => {
    for (const strain of strains) {
      const data = terpeneWeights(strain)
      if (!data) continue
      if (!data.ranked) expect(data.smells, strain.id).toBeUndefined()
      else expect(data.smells, strain.id).toEqual((strain.aromas ?? []).slice(0, 3))
    }
  })
  it('gives nearly every strain with a smell on record a picture of its own', () => {
    const pictures = strains.flatMap((strain) => {
      const data = terpeneWeights(strain)
      return data?.ranked && data.smells?.length ? [`${data.weights.map(({ id }) => id).join()}|${[...data.smells].sort().join()}`] : []
    })
    expect(pictures.length - new Set(pictures).size).toBeLessThanOrEqual(1)
  })
  it('opens the cage towards the visitor only', () => {
    expect(ringSize(-1)).toBe(1)
    expect(ringSize(OPEN_FROM)).toBe(1)
    expect(ringSize(1)).toBe(0)
  })
})
