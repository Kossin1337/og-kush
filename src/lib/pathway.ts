/** How the plant builds its compounds: the same atoms, moved from molecule to molecule. Pure geometry, no three.js. */
import type { Vec3 } from './moleculeGeometry'

export interface PathMolecule {
  id: string
  smiles: string
  formula: string
  atoms: { key: string; element: string; at: Vec3 }[]
  hydrogens: Record<string, Vec3[]>
  bonds: [string, string, number][]
}

export interface PathPart {
  molecule: string
  name: string
  /** Its atoms are the second set of those that were there before: one molecule becomes two. */
  copy?: boolean
}

export interface PathStep {
  id: string
  chapter: 'ten' | 'fifteen' | 'cannabinoids'
  title: string
  text: string
  terpene?: string
  parts: PathPart[]
  /** What breaks away from every part in this step. */
  leaves?: string
  sources: string[]
}

export interface PathSource {
  title: string
  /** What it is about, in a word or two, where a step has more than one. */
  about?: string
  year: number
  url: string
  verification: 'abstract' | 'full-text'
  says: string
}

/** Which piece an atom came from. Colours show it. */
export type Origin = 'first' | 'second' | 'third' | 'core' | 'handle' | 'oxygen'

const SECOND = new Set(['A5', 'A6', 'A7', 'A8', 'A10'])
export const originOf = (key: string, element: string): Origin => {
  if ('DEF'.includes(key[0]!)) return 'handle'
  if (element === 'O') return 'oxygen'
  if (key[0] === 'N') return 'third'
  if (key[0] === 'R') return 'core'
  return SECOND.has(key) ? 'second' : 'first'
}

/** One heavy atom or hydrogen at one step. `part` is the molecule it turns with. */
export interface Spot {
  at: Vec3
  part: number
}
export interface StepPlan {
  atoms: Map<string, Spot & { element: string; origin: Origin }>
  hydrogens: Map<string, Spot>
  /** By "a|b". */
  bonds: Map<string, { a: string; b: string; order: number }>
  /** Half the width and half the height of each part while it turns upright. */
  parts: { name: string; wide: number; high: number }[]
}

export const COPY = '*'

const reach = (molecule: PathMolecule) => {
  const points = [...molecule.atoms.map(({ at }) => at), ...Object.values(molecule.hydrogens).flat()]
  return { wide: Math.max(...points.map(([x, , z]) => Math.hypot(x, z))) + 0.45, high: Math.max(...points.map(([, y]) => Math.abs(y))) + 0.45 }
}

const middleOf = (molecule: PathMolecule): Vec3 => {
  const points = molecule.atoms.map(({ at }) => at)
  const mid = (axis: 0 | 1 | 2) => (Math.max(...points.map((p) => p[axis])) + Math.min(...points.map((p) => p[axis]))) / 2
  return [mid(0), mid(1), mid(2)]
}
const centred = (molecule: PathMolecule): PathMolecule => {
  const [x, y, z] = middleOf(molecule)
  const move = ([a, b, c]: Vec3): Vec3 => [a - x, b - y, c - z]
  return {
    ...molecule,
    atoms: molecule.atoms.map((atom) => ({ ...atom, at: move(atom.at) })),
    hydrogens: Object.fromEntries(Object.entries(molecule.hydrogens).map(([key, points]) => [key, points.map(move)])),
  }
}

/** Where every atom of a step stands, seen from the middle of its own molecule. */
export function planStep(step: PathStep, molecules: PathMolecule[]): StepPlan {
  const plan: StepPlan = { atoms: new Map(), hydrogens: new Map(), bonds: new Map(), parts: [] }
  const add = (molecule: PathMolecule, part: number, prefix: string) => {
    for (const { key, element, at } of molecule.atoms) plan.atoms.set(prefix + key, { at, part, element, origin: originOf(key, element) })
    for (const [key, points] of Object.entries(molecule.hydrogens)) points.forEach((at, i) => plan.hydrogens.set(`${prefix}${key}/${i}`, { at, part }))
    for (const [a, b, order] of molecule.bonds) {
      const [from, to] = a < b ? [a, b] : [b, a]
      plan.bonds.set(`${prefix}${from}|${prefix}${to}`, { a: prefix + from, b: prefix + to, order })
    }
  }
  const find = (id: string) => {
    const molecule = molecules.find((one) => one.id === id)
    if (!molecule) throw new Error(`No molecule "${id}"`)
    return centred(molecule)
  }
  step.parts.forEach(({ molecule: id, name, copy }, part) => {
    const molecule = find(id)
    add(molecule, part, copy ? COPY : '')
    plan.parts.push({ name, ...reach(molecule) })
  })
  if (step.leaves) {
    const gas = find(step.leaves)
    // It floats above the molecule it came from.
    step.parts.forEach(({ copy }, part) => {
      const lift = plan.parts[part]!.high + 0.9
      add({ ...gas, atoms: gas.atoms.map((atom) => ({ ...atom, at: [atom.at[0] * 1, lift + atom.at[1] * 0.4, atom.at[2]] })) }, part, copy ? COPY : '')
    })
    plan.parts = plan.parts.map((part) => ({ ...part, high: part.high + 1.1 }))
  }
  return plan
}

/** An atom on its way from one step to the next. Null where it does not exist. */
export interface Flight {
  key: string
  element: string
  origin: Origin
  from: Spot | null
  to: Spot | null
}
export interface BondChange {
  a: string
  b: string
  from: number
  to: number
}
export interface Change {
  atoms: Flight[]
  hydrogens: { key: string; parent: string; from: Spot | null; to: Spot | null }[]
  bonds: BondChange[]
}

const plainKey = (key: string) => key.replace(COPY, '')
const distance = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

/** What moves between two steps. A copy that was not there yet starts at the atom it was made from. */
export function changeBetween(before: StepPlan, after: StepPlan): Change {
  const origin = <T extends Spot>(from: Map<string, T>, key: string): T | null => from.get(key) ?? (key.startsWith(COPY) ? (from.get(plainKey(key)) ?? null) : null)
  const keys = [...new Set([...before.atoms.keys(), ...after.atoms.keys()])]
  const atoms = keys.map((key): Flight => {
    const to = after.atoms.get(key) ?? null
    const from = before.atoms.get(key) ?? (to && origin(before.atoms, key))
    const { element, origin: piece } = (to ?? from)!
    return { key, element, origin: piece, from, to }
  })

  const parents = new Map<string, { from: Spot[]; to: Spot[] }>()
  const collect = (side: 'from' | 'to', plan: StepPlan) => {
    for (const [key, spot] of plan.hydrogens) {
      const parent = key.split('/')[0]!
      const entry = parents.get(parent) ?? { from: [], to: [] }
      entry[side].push(spot)
      parents.set(parent, entry)
    }
  }
  collect('from', before)
  collect('to', after)
  const hydrogens: Change['hydrogens'] = []
  for (const [parent, { from, to }] of parents) {
    let old = from
    if (old.length === 0 && parent.startsWith(COPY) && !before.atoms.has(parent)) old = parents.get(plainKey(parent))?.from ?? []
    const left = [...old]
    // Each hydrogen goes to the nearest place that is free.
    const pairs = to.map((spot) => {
      const i = left.reduce((best, one, index) => (best < 0 || distance(one.at, spot.at) < distance(left[best]!.at, spot.at) ? index : best), -1)
      return { from: i < 0 ? null : left.splice(i, 1)[0]!, to: spot as Spot | null }
    })
    if (from.length > 0) pairs.push(...left.map((spot) => ({ from: spot, to: null })))
    pairs.forEach((pair, i) => hydrogens.push({ key: `${parent}/${i}`, parent, ...pair }))
  }

  const bonds = [...new Set([...before.bonds.keys(), ...after.bonds.keys()])].map((key): BondChange => {
    const [a, b] = key.split('|') as [string, string]
    const then = before.bonds.get(key) ?? (a.startsWith(COPY) ? before.bonds.get(`${plainKey(a)}|${plainKey(b)}`) : undefined)
    return { a, b, from: then?.order ?? 0, to: after.bonds.get(key)?.order ?? 0 }
  })
  return { atoms, hydrogens, bonds }
}

/** The parts of a step side by side, or one above the other in an upright window. Returns the middles and the room they need. */
export function arrange(parts: StepPlan['parts'], upright: boolean, gap = 0.7): { middles: Vec3[]; wide: number; high: number } {
  const size = (part: StepPlan['parts'][number]) => (upright ? part.high : part.wide) * 2
  const length = parts.reduce((sum, part) => sum + size(part), 0) + gap * (parts.length - 1)
  let at = -length / 2
  const middles = parts.map((part): Vec3 => {
    const middle = at + size(part) / 2
    at += size(part) + gap
    return upright ? [0, -middle, 0] : [middle, 0, 0]
  })
  const across = Math.max(...parts.map((part) => (upright ? part.wide : part.high))) * 2
  return upright ? { middles, wide: across, high: length } : { middles, wide: length, high: across }
}
