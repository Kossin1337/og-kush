import type { Confidence, Source } from '@/lib/types'

export interface Place {
  lon: number
  lat: number
}

export interface PlantedStrain extends Place {
  id: string
  /** The era in which it comes up, counted from 0. */
  era: number
  /** Has a bloom to stand on its stem. The others are a bare seed. */
  bloom: boolean
}

export interface GlobeData {
  planted: PlantedStrain[]
  /** Parent to offspring, as positions in `planted`. Only links with a source we opened. */
  links: { from: number; to: number; unsure: boolean }[]
}

export interface Parent {
  id: string
  name: string
  lead: string | null
  /** Null when nobody knows where it comes from. */
  home: Place | null
  confidence: Confidence
  sources: Source[]
}

/** One crossing of the story: what it shows, and what it rests on. */
export interface Cross {
  id: string
  name: string
  lead: string | null
  when: string
  where: string
  home: Place
  confidence: Confidence
  story: string
  sources: Source[]
  parents: Parent[]
}
