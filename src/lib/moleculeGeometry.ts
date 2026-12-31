/** Pure geometry and wording for molecules. No React, no three.js. */
import type { Bond, Molecule } from './molecules'

export type Vec3 = [number, number, number]

/** Distance between the two lines of a double bond, flat and in 3D. */
export const DOUBLE_GAP = 0.3
/** How much shorter the inner line of a flat double bond is, at each end. */
const INNER_TRIM = 0.2

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const scale = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s]
const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const mixVec = (a: Vec3, b: Vec3, t: number): Vec3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]

const unit = (a: Vec3): Vec3 | null => {
  const length = Math.hypot(...a)
  return length > 1e-6 ? scale(a, 1 / length) : null
}

/** The part of `v` at right angles to the unit vector `axis`. */
const across = (v: Vec3, axis: Vec3): Vec3 => sub(v, scale(axis, dot(v, axis)))

export const isHeavyBond = (molecule: Molecule, bond: Bond) =>
  bond.a < molecule.flat.length && bond.b < molecule.flat.length

const heavyNeighbours = (molecule: Molecule, atom: number, except: number): number[] =>
  molecule.bonds
    .filter((bond) => isHeavyBond(molecule, bond) && (bond.a === atom || bond.b === atom))
    .map((bond) => (bond.a === atom ? bond.b : bond.a))
    .filter((other) => other !== except)

/** Where an atom sits in the flat drawing. Hydrogens hide inside the atom that carries them. */
export function flatPosition(molecule: Molecule, atom: number): Vec3 {
  const own = molecule.flat[atom]
  if (own) return [own[0], own[1], 0]
  const bond = molecule.bonds.find(({ a, b }) => a === atom || b === atom)
  const parent = molecule.flat[bond ? (bond.a === atom ? bond.b : bond.a) : -1]
  return parent ? [parent[0], parent[1], 0] : [0, 0, 0]
}

export const solidPosition = (molecule: Molecule, atom: number): Vec3 => {
  const { x, y, z } = molecule.atoms[atom]!
  return [x, y, z]
}

/**
 * Which side of a flat double bond the inner line goes: 1 is left of a-to-b, -1 is right. The side with more
 * neighbours wins, which puts the line inside a ring. A tie goes left.
 */
export function innerSide(molecule: Molecule, bond: Bond): -1 | 1 {
  const a = flatPosition(molecule, bond.a)
  const b = flatPosition(molecule, bond.b)
  const direction = sub(b, a)
  const side = (from: Vec3) => (other: number) => {
    const v = sub(flatPosition(molecule, other), from)
    return Math.sign(Math.round((direction[0] * v[1] - direction[1] * v[0]) * 1000))
  }
  const total = [
    ...heavyNeighbours(molecule, bond.a, bond.b).map(side(a)),
    ...heavyNeighbours(molecule, bond.b, bond.a).map(side(b)),
  ].reduce((sum, s) => sum + s, 0)
  return total < 0 ? -1 : 1
}

export interface Stick {
  a: number
  b: number
  from: Vec3
  to: Vec3
}

/**
 * All bond sticks between the flat drawing (t = 0) and the 3D shape (t = 1), ready to draw.
 * A double bond gives two sticks. Their gap turns from the drawing plane into the plane of the neighbours.
 */
export function createSticks(molecule: Molecule): (positions: readonly Vec3[], t: number) => Stick[] {
  const plans = molecule.bonds.map((bond) => {
    if (bond.order < 2) return { bond, side: 1, flatNormal: null, solidNormal: null }
    const flatAxis = unit(sub(flatPosition(molecule, bond.b), flatPosition(molecule, bond.a)))!
    const flatNormal: Vec3 = [-flatAxis[1], flatAxis[0], 0]
    const axis = unit(sub(solidPosition(molecule, bond.b), solidPosition(molecule, bond.a)))!
    // Any heavy neighbour spans the plane of a double bond. Keep the sign it has in the flat drawing.
    let solidNormal: Vec3 | null = null
    for (const [end, other] of [
      [bond.a, bond.b],
      [bond.b, bond.a],
    ] as const) {
      for (const n of heavyNeighbours(molecule, end, other)) {
        const inPlane = unit(across(sub(solidPosition(molecule, n), solidPosition(molecule, end)), axis))
        const drawn = dot(sub(flatPosition(molecule, n), flatPosition(molecule, end)), flatNormal)
        if (!inPlane || Math.abs(drawn) < 0.1) continue
        solidNormal ??= scale(inPlane, Math.sign(drawn))
      }
    }
    return { bond, side: innerSide(molecule, bond), flatNormal, solidNormal: solidNormal ?? flatNormal }
  })

  return (positions, t) =>
    plans.flatMap(({ bond, side, flatNormal, solidNormal }) => {
      const from = positions[bond.a]!
      const to = positions[bond.b]!
      const { a, b } = bond
      if (!flatNormal || !solidNormal) return [{ a, b, from, to }]
      const span = sub(to, from)
      const axis = unit(span) ?? [1, 0, 0]
      const normal = unit(across(mixVec(flatNormal, solidNormal, t), axis)) ?? flatNormal
      const half = DOUBLE_GAP / 2
      return [-1, 1].map((k) => {
        // The flat drawing keeps one line on the atoms and trims the other.
        const flatOffset = k === side ? k * DOUBLE_GAP : 0
        const trim = k === side ? INNER_TRIM * (1 - t) : 0
        const shift = scale(normal, mix(flatOffset, k * half, t))
        const inset = scale(axis, trim)
        return {
          a,
          b,
          from: [from[0] + shift[0] + inset[0], from[1] + shift[1] + inset[1], from[2] + shift[2] + inset[2]] as Vec3,
          to: [to[0] + shift[0] - inset[0], to[1] + shift[1] - inset[1], to[2] + shift[2] - inset[2]] as Vec3,
        }
      })
    })
}

/** Side of the square that holds the flat drawing and the 3D shape while it spins upright. */
export function viewSize(molecule: Molecule): number {
  const solid = molecule.atoms.flatMap(({ x, y, z }) => [Math.hypot(x, z) + 0.3, Math.abs(y) + 0.3])
  const flat = molecule.flat.flatMap(([x, y]) => [Math.abs(x) + 0.6, Math.abs(y) + 0.5])
  return 2 * Math.max(...solid, ...flat) * 1.05
}

/** Text for atoms a skeletal drawing has to name, such as OH. Carbons stay unlabelled. */
export function atomLabel(molecule: Molecule, atom: number): { text: string; reversed: boolean } | null {
  const element = molecule.atoms[atom]?.element
  if (!element || element === 'C' || element === 'H') return null
  const bonded = molecule.bonds.filter(({ a, b }) => a === atom || b === atom).map(({ a, b }) => (a === atom ? b : a))
  const hydrogens = bonded.filter((other) => molecule.atoms[other]?.element === 'H').length
  const text = hydrogens === 0 ? '' : hydrogens === 1 ? 'H' : `H${subscript(String(hydrogens))}`
  const heavy = bonded.find((other) => other < molecule.flat.length)
  // With the rest of the molecule on the right, the hydrogen is written first: HO, not OH.
  const reversed = heavy !== undefined && text !== '' && molecule.flat[heavy]![0] - molecule.flat[atom]![0] > 0.3
  return { text: reversed ? `${text}${element}` : `${element}${text}`, reversed }
}

export const subscript = (formula: string): string => formula.replace(/\d/g, (d) => String.fromCharCode(0x2080 + Number(d)))

const ELEMENT_NAME: Record<string, string> = { C: 'carbon', H: 'hydrogen', O: 'oxygen', N: 'nitrogen', S: 'sulfur' }
export const elementName = (symbol: string): string => ELEMENT_NAME[symbol] ?? symbol

/** Carbon, hydrogen, then the rest by name: the order formulas use. */
export const elementsOf = (molecule: Molecule): { symbol: string; count: number }[] =>
  [...new Set(['C', 'H', ...molecule.atoms.map((atom) => atom.element).sort()])].map((symbol) => ({
    symbol,
    count: molecule.atoms.filter((atom) => atom.element === symbol).length,
  }))

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six']
const count = (n: number, noun: string) => `${WORDS[n] ?? n} ${noun}${n === 1 ? '' : 's'}`

/** The picture in words: atoms, rings and double bonds, all counted from the data. */
export function describeMolecule(molecule: Molecule): string {
  const atoms = elementsOf(molecule).map(({ symbol, count: n }) => `${n} ${elementName(symbol)}`)
  const rings = molecule.bonds.length - molecule.atoms.length + 1
  const doubles = molecule.bonds.filter((bond) => bond.order === 2).length
  const list = `${atoms.slice(0, -1).join(', ')} and ${atoms.at(-1)} ${molecule.atoms.length === 1 ? 'atom' : 'atoms'}`
  return `${list}. ${rings === 0 ? 'An open chain' : `${count(rings, 'ring').replace(/^./, (c) => c.toUpperCase())}`} with ${count(doubles, 'double bond')}.`
}

/** What the source formula leaves open, or null when the drawn form is the only one it allows. */
export function stereoNote({ stereo }: Molecule): string | null {
  const open = [
    stereo.unspecifiedCentres > 0 && 'which mirror-image form is meant',
    stereo.unspecifiedDoubleBonds > 0 && 'which way round a double bond sits (E or Z)',
  ].filter(Boolean)
  if (open.length === 0) return null
  return `The structure in our source does not say ${open.join(' or ')}. The model shows one possible form.`
}
