import pathwayJson from '@data/pathway.json'
import stepsJson from '@data/pathway-steps.json'
import type { PathMolecule, PathSource, PathStep } from './pathway'

export const pathMolecules = pathwayJson.molecules as unknown as PathMolecule[]
export const pathSteps = stepsJson.steps as unknown as PathStep[]
export const pathSources = stepsJson.sources as unknown as Record<string, PathSource>
/** How the shapes were made. */
export const pathShapes = pathwayJson.about
