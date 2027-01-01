import { describe, expect, it } from 'vitest'
import { pathMolecules, pathSources, pathSteps } from '@/lib/chemistry'
import { changeBetween, planStep } from '@/lib/pathway'
import { terpenes } from '@/lib/data'
import { existsSync } from 'node:fs'

const counted = (formula: string) => Object.fromEntries([...formula.matchAll(/([A-Z][a-z]?)(\d*)/g)].map(([, element, n]) => [element, Number(n || 1)]))

describe('how the plant builds its compounds', () => {
  it('draws exactly the atoms of every formula', () => {
    for (const { id, formula, atoms, hydrogens, bonds } of pathMolecules) {
      const drawn: Record<string, number> = { H: Object.values(hydrogens).flat().length }
      for (const { element } of atoms) drawn[element] = (drawn[element] ?? 0) + 1
      if (drawn.H === 0) delete drawn.H
      expect(drawn, id).toEqual(counted(formula))
      const keys = new Set(atoms.map(({ key }) => key))
      expect(keys.size, id).toBe(atoms.length)
      for (const [a, b] of bonds) expect(keys.has(a) && keys.has(b), `${id} ${a} ${b}`).toBe(true)
    }
  })

  it('loses one carbon and two oxygens as carbon dioxide', () => {
    const formula = (id: string) => counted(pathMolecules.find((molecule) => molecule.id === id)!.formula)
    for (const [acid, neutral] of [['thca', 'thc'], ['cbda', 'cbd']] as const) {
      const [before, after] = [formula(acid), formula(neutral)]
      expect([before.C! - after.C!, before.O! - after.O!, before.H! - after.H!], acid).toEqual([1, 2, 0])
    }
  })

  it('keeps the carbons of a terpene through every change', () => {
    const plans = pathSteps.map((step) => planStep(step, pathMolecules))
    const at = (id: string) => pathSteps.findIndex((step) => step.id === id)
    for (const [from, to] of [['chain', 'myrcene'], ['myrcene', 'limonene'], ['limonene', 'pinene']] as const) {
      const change = changeBetween(plans[at(from)]!, plans[at(to)]!)
      const carbons = change.atoms.filter(({ element }) => element === 'C')
      expect(carbons).toHaveLength(10)
      expect(carbons.every((atom) => atom.from && atom.to), to).toBe(true)
    }
  })

  it('has a source, a picture and a working link for every step', () => {
    const used = new Set(pathSteps.flatMap(({ sources }) => sources))
    expect([...used].sort()).toEqual(Object.keys(pathSources).sort())
    for (const { id, sources, terpene, title, text } of pathSteps) {
      expect(sources.length, id).toBeGreaterThan(0)
      if (terpene) expect(terpenes.some((one) => one.id === terpene), id).toBe(true)
      expect(existsSync(`public/chemistry/${id}.webp`), id).toBe(true)
      expect(`${title} ${text}`).not.toMatch(/[—–·→]/)
    }
  })
})
