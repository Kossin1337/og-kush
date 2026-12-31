import { describe, expect, it } from 'vitest'
import { nuggetConfig, type NuggetQuality } from './nuggetConfig'
import { createCalyxGeometry } from './nuggetGeometry'
import { buildNuggetLayout, profileRadius } from './nuggetLayout'

const small: NuggetQuality = { ...nuggetConfig.quality.reduced, calyxDensity: 0.4, leaves: 20, pistils: 31, trichomes: 300 }

describe('buildNuggetLayout', () => {
  it('is deterministic, and the seed changes the bud', () => {
    const a = buildNuggetLayout(nuggetConfig, small)
    expect(buildNuggetLayout(nuggetConfig, small)).toEqual(a)
    expect(buildNuggetLayout({ ...nuggetConfig, seed: 7 }, small).calyxes.matrices).not.toEqual(a.calyxes.matrices)
  })

  it('makes the requested number of parts with finite numbers', () => {
    const l = buildNuggetLayout(nuggetConfig, small)
    expect(l.leaves.count).toBe(20)
    expect(l.trichomes.count).toBe(300)
    expect(l.pistils.reduce((n, set) => n + set.count, 0)).toBe(31)
    for (const set of [l.calyxes, l.leaves, l.core, l.trichomes, ...l.pistils]) {
      expect(set.matrices).toHaveLength(set.count * 16)
      expect(set.matrices.every(Number.isFinite)).toBe(true)
    }
  })

  it('keeps shading between 0 and 1', () => {
    const { shade } = buildNuggetLayout(nuggetConfig, small).calyxes
    expect(shade.every((s) => s >= 0 && s <= 1)).toBe(true)
  })

  it('survives a config with nothing in it', () => {
    const none = buildNuggetLayout(nuggetConfig, { ...small, leaves: 0, pistils: 0, trichomes: 0 })
    expect(none.trichomes.count).toBe(0)
    expect(none.calyxes.count).toBeGreaterThan(0)
  })
})

describe('profileRadius', () => {
  it('hits the control points and clamps outside', () => {
    const profile = [[0, 0.4], [0.5, 1], [1, 0.2]] as const
    expect(profileRadius(profile, 0.5)).toBeCloseTo(1)
    expect(profileRadius(profile, -1)).toBe(0.4)
    expect(profileRadius(profile, 2)).toBe(0.2)
    expect(profileRadius([], 0.5)).toBe(0)
  })
})

describe('createCalyxGeometry', () => {
  it('has outward normals', () => {
    const g = createCalyxGeometry(1)
    const p = g.getAttribute('position')
    const n = g.getAttribute('normal')
    // Second ring: the skin there faces away from the axis.
    for (let i = 11; i < 22; i++) expect(p.getX(i) * n.getX(i) + p.getZ(i) * n.getZ(i)).toBeGreaterThan(0)
  })
})
