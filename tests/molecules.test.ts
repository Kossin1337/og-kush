import { describe, expect, it } from 'vitest'
import { AROMA_FAMILIES, familiesOf } from '@/components/terpenes/aromaFamilies'
import { findingsFor, humanReach } from '@/components/terpenes/findings'
import { subjectOf } from '@/lib/paperFilters'
import { filtersToQuery, matches, parseFilters } from '@/components/terpenes/indexFilters'
import { contrast, inkOn } from '@/components/terpenes/ink'
import { leadsIn, occurrence } from '@/components/terpenes/occurrence'
import { papers, strains, terpenes } from '@/lib/data'
import {
  atomLabel,
  createSticks,
  describeMolecule,
  flatPosition,
  innerSide,
  solidPosition,
  stereoNote,
  type Vec3,
  viewSize,
} from '@/lib/moleculeGeometry'
import { type Molecule, moleculeFor, molecules, moleculesAbout } from '@/lib/molecules'
import { TERPENE_COLORS } from '@/lib/terpeneColors'
import type { Strain } from '@/lib/types'

const distance = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
const get = (id: string) => moleculeFor(id)!

const formulaOf = (m: Molecule) =>
  ['C', 'H', 'O']
    .map((e) => [e, m.atoms.filter((a) => a.element === e).length] as const)
    .filter(([, n]) => n > 0)
    .map(([e, n]) => (n === 1 ? e : `${e}${n}`))
    .join('')

describe('data/molecules.json', () => {
  it('covers every terpene with a SMILES. If this fails, run scripts/molecules/build.py', () => {
    const wanted = terpenes.filter((t) => t.smiles && t.formula).map((t) => `${t.id} ${t.smiles} ${t.formula}`)
    const have = new Set(molecules.map((m) => `${m.id} ${m.smiles} ${m.formula}`))
    expect(wanted.filter((key) => !have.has(key))).toEqual([])
  })

  it('says the shapes are computed', () => {
    expect(moleculesAbout.kind).toMatch(/computed/)
    expect(moleculesAbout.kind).toMatch(/not measured/)
  })

  it.each(molecules.map((m) => [m.id, m] as const))('%s is chemically sound', (_, m) => {
    expect(formulaOf(m)).toBe(m.formula)
    const valence: Record<string, number> = { C: 4, H: 1, O: 2 }
    m.atoms.forEach((atom, i) => {
      const order = m.bonds.filter((b) => b.a === i || b.b === i).reduce((sum, b) => sum + b.order, 0)
      expect(order).toBe(valence[atom.element])
    })
    for (const { a, b, order } of m.bonds) {
      const length = distance(solidPosition(m, a), solidPosition(m, b))
      const hydrogen = m.atoms[a]!.element === 'H' || m.atoms[b]!.element === 'H'
      const [low, high] = hydrogen ? [0.9, 1.15] : order === 2 ? [1.3, 1.4] : [1.38, 1.62]
      expect(length).toBeGreaterThan(low!)
      expect(length).toBeLessThan(high!)
    }
    // Nothing overlaps.
    m.atoms.forEach((_, i) =>
      m.atoms.slice(i + 1).forEach((__, k) => expect(distance(solidPosition(m, i), solidPosition(m, i + 1 + k))).toBeGreaterThan(0.9)),
    )
  })
})

describe('molecule geometry', () => {
  it.each(molecules.map((m) => [m.id, m] as const))('%s: sticks follow the atoms, flat and in 3D', (_, m) => {
    const doubles = m.bonds.filter((b) => b.order === 2).length
    const sticksAt = createSticks(m)
    for (const [t, place] of [
      [0, flatPosition],
      [0.5, solidPosition],
      [1, solidPosition],
    ] as const) {
      const at = m.atoms.map((_, i) => place(m, i))
      const sticks = sticksAt(at, t)
      expect(sticks).toHaveLength(m.bonds.length + doubles)
      for (const stick of sticks) {
        expect([...stick.from, ...stick.to].every(Number.isFinite)).toBe(true)
        expect(distance(stick.from, at[stick.a]!)).toBeLessThan(0.4)
        expect(distance(stick.to, at[stick.b]!)).toBeLessThan(0.4)
      }
    }
  })

  it('draws the inner line of a ring double bond inside the ring', () => {
    const m = get('limonene')
    const ring = m.bonds.find((b) => b.order === 2 && !m.bonds.some((o) => o !== b && o.order === 2 && [o.a, o.b].includes(b.a)) && flatNeighbours(m, b.a) > 1 && flatNeighbours(m, b.b) > 1 && inRing(m, b.a, b.b))!
    const [a, b] = [flatPosition(m, ring.a), flatPosition(m, ring.b)]
    const members = ringOf(m, ring.a, ring.b).map((i) => flatPosition(m, i))
    const centre = [0, 1].map((k) => members.reduce((s, p) => s + p[k]!, 0) / members.length)
    const cross = (b[0] - a[0]) * (centre[1]! - a[1]) - (b[1] - a[1]) * (centre[0]! - a[0])
    expect(Math.sign(cross)).toBe(innerSide(m, ring))
  })

  it('the view holds the flat drawing and the upright spin', () => {
    for (const m of molecules) {
      const half = viewSize(m) / 2
      for (const { x, y, z } of m.atoms) {
        expect(Math.hypot(x, z)).toBeLessThan(half)
        expect(Math.abs(y)).toBeLessThan(half)
      }
      for (const [x, y] of m.flat) expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(half)
    }
  })

  it('names what a skeletal drawing must name', () => {
    const m = get('linalool')
    const oxygen = m.atoms.findIndex((a) => a.element === 'O')
    expect(atomLabel(m, oxygen)?.text).toMatch(/^(OH|HO)$/)
    expect(atomLabel(m, 0)).toBeNull()
  })

  it('describes molecules in words', () => {
    expect(describeMolecule(get('myrcene'))).toBe('10 carbon and 16 hydrogen atoms. An open chain with three double bonds.')
    expect(describeMolecule(get('limonene'))).toBe('10 carbon and 16 hydrogen atoms. One ring with two double bonds.')
    expect(describeMolecule(get('alpha-pinene'))).toContain('Two rings with one double bond')
    expect(describeMolecule(get('linalool'))).toContain('and 1 oxygen')
  })

  it('says when the source leaves the form open', () => {
    expect(stereoNote(get('limonene'))).toMatch(/mirror-image/)
    expect(stereoNote(get('ocimene'))).toMatch(/E or Z/)
    expect(stereoNote(get('beta-caryophyllene'))).toBeNull()
  })
})

const flatNeighbours = (m: Molecule, i: number) =>
  m.bonds.filter((b) => (b.a === i || b.b === i) && Math.max(b.a, b.b) < m.flat.length).length

/** Shortest way from a to b that does not use the bond between them, or nothing. */
function ringOf(m: Molecule, a: number, b: number): number[] {
  const queue = [[a]]
  while (queue.length > 0) {
    const path = queue.shift()!
    const last = path.at(-1)!
    if (last === b) return path
    for (const bond of m.bonds) {
      if (bond.a !== last && bond.b !== last) continue
      const next = bond.a === last ? bond.b : bond.a
      if (path.includes(next) || (last === a && next === b)) continue
      queue.push([...path, next])
    }
  }
  return []
}
const inRing = (m: Molecule, a: number, b: number) => ringOf(m, a, b).length > 0

describe('findings', () => {
  it('takes the outcome from the data, and says nothing when nothing was tested', () => {
    const base = terpenes[0]!
    const claim = (outcome: 'null' | 'safety' | null) => ({ claim: 'x', evidenceLevel: 'review' as const, paperIds: [], outcome })
    const outcomes = findingsFor({ ...base, evidence: [claim('null'), claim('safety'), claim(null)] }, []).map((f) => f.outcome)
    expect(outcomes.sort()).toEqual(['null', 'safety', 'untested'])
  })

  it.each(terpenes.map((t) => [t.id, t] as const))('%s: nothing is lost and people come first', (_, terpene) => {
    const findings = findingsFor(terpene, papers)
    const shown = new Set(findings.flatMap((f) => f.papers.map((p) => p.id)))
    const expected = [
      ...terpene.evidence.flatMap((e) => e.paperIds),
      ...papers.filter((p) => p.terpenes.includes(terpene.id)).map((p) => p.id),
    ]
    expect(expected.filter((id) => !shown.has(id))).toEqual([])
    expect(new Set(findings.map((f) => f.text)).size).toBe(findings.length)
    const lastHuman = findings.map((f) => f.subject).lastIndexOf('people')
    expect(findings.slice(0, lastHuman + 1).every((f) => f.subject === 'people')).toBe(true)
    // Markers are for labels, never for readers.
    expect(findings.filter((f) => /^(safety signal|null result|safety\b|supports entourage)/i.test(f.text))).toEqual([])
    for (const claim of terpene.evidence.filter((e) => /^safety signal/i.test(e.claim))) {
      expect(findings.some((f) => f.outcome === 'safety' && claim.claim.toLowerCase().endsWith(f.text.slice(-40).toLowerCase()))).toBe(true)
    }
  })
})

describe('the one sentence in the list', () => {
  const told = terpenes.flatMap((terpene) =>
    terpene.short ? [{ id: terpene.id, ...terpene.short, findings: findingsFor(terpene, papers) }] : [],
  )
  it('is there for every terpene we hold a study of', () => {
    expect(terpenes.filter(({ short, evidence }) => Boolean(short) !== evidence.length > 0).map(({ id }) => id)).toEqual([])
  })
  it('is short, and rests on papers that the terpene page shows', () => {
    expect(told.filter(({ text }) => text.length > 90).map(({ text }) => text)).toEqual([])
    const shown = (findings: ReturnType<typeof findingsFor>) => findings.flatMap(({ papers: cited }) => cited.map(({ id }) => id))
    expect(told.filter(({ paperIds, findings }) => paperIds.length === 0 || paperIds.some((id) => !shown(findings).includes(id))).map(({ id }) => id)).toEqual([])
  })
  it('tells of people where there are any, and names animals and cells where there are none', () => {
    const wrong = told.filter(({ text, paperIds, findings }) =>
      humanReach(findings) === 'none'
        ? !/\b(mice|rats|animals|cells|lab|dish)\b/i.test(text)
        : paperIds.some((id) => subjectOf(papers.find((paper) => paper.id === id)!) !== 'people'),
    )
    expect(wrong.map(({ id }) => id)).toEqual([])
  })
})

describe('humanReach', () => {
  const reachOf = (id: string) => {
    const terpene = terpenes.find((item) => item.id === id)
    if (!terpene) throw new Error(id)
    return humanReach(findingsFor(terpene, papers))
  }
  it('asks whether people got the terpene itself, not a mix with it', () => {
    const given = (subject: 'people' | 'animals', mixture: boolean) => ({ subject, mixture })
    expect(humanReach([given('people', true), given('people', false)])).toBe('alone')
    expect(humanReach([given('people', true), given('animals', false)])).toBe('mixture')
    expect(humanReach([given('animals', false)])).toBe('none')
    expect(humanReach([])).toBe('none')
  })
  it('puts a six-terpene medicine in the middle, and a skin test with the pure terpene in front', () => {
    expect([reachOf('camphene'), reachOf('geraniol'), reachOf('ocimene')]).toEqual(['mixture', 'alone', 'none'])
  })
})

describe('strains with a terpene', () => {
  const strain = (id: string, part: Partial<Strain>): Strain => ({
    id,
    name: id,
    aliases: [],
    type: null,
    terpeneProfile: null,
    cannabinoids: null,
    notes: null,
    ...part,
  })
  const profile = (unit: string, values: Record<string, number>): Partial<Strain> => ({
    terpeneProfile: { unit, n: null, method: null, values, sourceIds: ['x'], verification: 'abstract' },
  })
  const sample = [
    strain('low', profile('ug/g', { myrcene: 1000, limonene: 3000 })),
    strain('high', profile('mg/g', { myrcene: 6, limonene: 2 })),
    strain('second', { dominantTerpenes: ['limonene', 'myrcene'] }),
    strain('first', { dominantTerpenes: ['myrcene', 'pinene'] }),
  ]

  it('orders measured strains by share, not by raw number, and keeps rankings apart', () => {
    const data = occurrence('myrcene', sample)
    expect(data.measured.map((m) => [m.strain.id, m.share, m.leads])).toEqual([
      ['high', 0.75, true],
      ['low', 0.25, false],
    ])
    expect(data.ranked.map((r) => [r.strain.id, r.place])).toEqual([
      ['first', 1],
      ['second', 2],
    ])
    expect(leadsIn(data)).toBe(2)
  })

  it('never assigns unnamed pinene to one form', () => {
    for (const id of ['alpha-pinene', 'beta-pinene']) {
      const data = occurrence(id, sample)
      expect(data.ranked).toEqual([])
      expect(data.unnamed.map((r) => r.strain.id)).toEqual(['first'])
    }
    expect(occurrence('limonene', strains).unnamed).toEqual([])
  })
})

describe('terpene index', () => {
  it('filters survive a round trip through the URL and ignore nonsense', () => {
    const filters = { aroma: 'pine and wood', evidence: 'mixture' } as const
    expect(parseFilters(`?${filtersToQuery(filters)}`)).toEqual(filters)
    expect(parseFilters('?aroma=petrol&studied=maybe')).toEqual({ aroma: '', evidence: 'all' })
    expect(matches({ families: ['citrus'], human: 'none' }, { aroma: 'citrus', evidence: 'none' })).toBe(true)
    expect(matches({ families: ['citrus'], human: 'mixture' }, { aroma: 'citrus', evidence: 'alone' })).toBe(false)
  })

  it('puts every aroma in a family', () => {
    for (const { aroma } of terpenes) {
      if (aroma.length > 0) expect(familiesOf(aroma).length).toBeGreaterThan(0)
      expect(familiesOf(aroma).every((family) => AROMA_FAMILIES.includes(family))).toBe(true)
    }
    expect(familiesOf(['lemon', 'something new'])).toEqual(['citrus', 'other'])
  })

  it('drawings stand out from every terpene colour', () => {
    for (const color of Object.values(TERPENE_COLORS)) expect(contrast(color, inkOn(color))).toBeGreaterThanOrEqual(3)
  })
})
