import { findingsFor, humanReach } from '@/components/terpenes/findings'
import { galaxy } from '@/components/galaxy/data'
import atlas from '@/components/galaxy/atlas.json'
import { papers, strains, terpenes } from '@/lib/data'
import { HOME_DISTANCE } from '@/lib/galaxy'
import { measurement } from '@/lib/strainTerpenes'
import type { LabStrain } from './jar'

/** Server only: what the browser needs to know about strains and terpenes, and no more. */

/** Every unit that amounts in flower are published in, as parts of one percent. */
const TO_PERCENT: Record<string, number> = { 'mg/g': 0.1, 'µg/mg': 0.1, 'µg/g': 0.0001, '% dry weight': 1, '% by weight': 1 }

export const labStrains: LabStrain[] = strains.flatMap((strain) => {
  const data = measurement(strain)
  const factor = data && TO_PERCENT[data.unit]
  if (!data || data.basis !== 'flower' || !factor) return []
  return [
    {
      id: strain.id,
      name: strain.name,
      samples: data.n,
      percent: Object.fromEntries(data.readings.map(({ id, value }) => [id, value * factor])),
      zero: [...data.trace, ...data.absent],
    },
  ]
})

/** Well-known names with a clearly different colour each, picked by hand. Not a ranking. */
const STARTERS = ['og-kush', 'gelato', 'blue-dream', 'jack-herer', 'sour-diesel', 'girl-scout-cookies']
export const starters = STARTERS.filter((id) => labStrains.some((strain) => strain.id === id))

export interface JarTerpene {
  id: string
  name: string
  /** Findings in people on this terpene, and whether any study gave it alone. */
  people: number
  reach: 'alone' | 'mixture' | 'none'
}

export const jarTerpenes: JarTerpene[] = terpenes.map((terpene) => {
  const findings = findingsFor(terpene, papers)
  return {
    id: terpene.id,
    name: terpene.name,
    people: findings.filter(({ subject }) => subject === 'people').length,
    reach: humanReach(findings),
  }
})

export interface MapBloom {
  id: string
  name: string
  x: number
  y: number
  /** Near blooms look larger, as in the galaxy. */
  size: number
  /** Place in the sheet of stills. */
  cell: number
}

/** The galaxy as seen from home, in units of a bloom's radius. */
export const mapBlooms: MapBloom[] = galaxy.strains.map(({ id, name, position: [x, y, z] }) => {
  const size = HOME_DISTANCE / (HOME_DISTANCE - z)
  const round = (value: number) => Math.round(value * 100) / 100
  return { id, name, x: round(x * size), y: round(-y * size), size: round(size), cell: atlas.blooms.ids.indexOf(id) }
})
export const mapSheet = { columns: atlas.blooms.columns, rows: atlas.blooms.rows }
