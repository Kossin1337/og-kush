import lawsJson from '@data/laws.json'
import type { LawPlace } from './laws'

/** The whole file. For pages and routes only: client code gets slim places and asks for the rest. */
export const lawPlaces = lawsJson.places as unknown as LawPlace[]
export const lawsChecked = lawsJson.checked
export const lawPlace = (id: string): LawPlace | undefined => lawPlaces.find((place) => place.id === id)
