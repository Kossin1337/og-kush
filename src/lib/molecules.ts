import moleculesJson from '@data/molecules.json'

export interface Atom {
  element: string
  x: number
  y: number
  z: number
}

export interface Bond {
  a: number
  b: number
  order: number
  /** Only for stereocentres the SMILES defines. The narrow end is at `a`. */
  stereo?: 'wedge' | 'dash'
}

/** Computed with RDKit by scripts/molecules/build.py. Not a measured structure. Lengths are in angstrom. */
export interface Molecule {
  id: string
  smiles: string
  formula: string
  molecularWeight: number
  stereo: { unspecifiedCentres: number; unspecifiedDoubleBonds: number; drawnSmiles: string }
  /** Heavy atoms first, then hydrogens. */
  atoms: Atom[]
  bonds: Bond[]
  /** Flat drawing position of each heavy atom. */
  flat: [number, number][]
}

export const moleculesAbout = moleculesJson.about
export const molecules = moleculesJson.molecules as unknown as Molecule[]

export const moleculeFor = (id: string): Molecule | undefined => molecules.find((m) => m.id === id)
