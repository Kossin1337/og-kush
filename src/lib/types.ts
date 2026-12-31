/** Mirrors docs/research/DATA-CONTRACT.md. */
export type Verification = 'full-text' | 'abstract' | 'search-snippet' | 'dataset'
export type SourceType = 'community' | 'breeder' | 'press' | 'academic'
export type EvidenceLevel =
  | 'systematic-review'
  | 'rct'
  | 'observational'
  | 'animal'
  | 'in-vitro'
  | 'review'
  | 'chemistry'
export type Confidence = 'documented' | 'widely-reported' | 'disputed'

export interface Source {
  title: string
  url: string
  sourceType: SourceType
  verification: Verification
}

export interface Paper {
  id: string
  title: string
  authors: string | string[] | null
  year: number | null
  journal: string | null
  doi: string | null
  pmid: string | null
  url: string | null
  evidenceLevel: EvidenceLevel
  terpenes: string[]
  finding: string
  limitations: string | null
  verification: Verification
}

export interface Terpene {
  id: string
  name: string
  class: string | null
  formula: string | null
  smiles: string | null
  aroma: string[]
  boilingPointC: number | null
  alsoFoundIn: string[]
  evidence: { claim: string; evidenceLevel: EvidenceLevel; paperIds: string[] }[]
  sources: Source[]
}

export interface TerpeneProfile {
  unit: string
  n: number | null
  method: string | null
  values: Record<string, number>
  sourceIds: string[]
  verification: Verification
}

export interface Strain {
  id: string
  name: string
  aliases: string[]
  type: string | null
  terpeneProfile: TerpeneProfile | null
  dominantTerpenes?: string[]
  dominantSources?: Source[]
  cannabinoids: unknown
  notes: string | null
}

export interface LineageNode {
  id: string
  name: string
  kind: 'landrace' | 'cultivar'
  origin: { place: string; country: string | null; lat: number | null; lon: number | null } | null
  era: string | null
  breeder: string | null
  story: string | null
  confidence: Confidence
  sources: Source[]
}

export interface LineageEdge {
  parent: string
  child: string
  confidence: Confidence
  sources: Source[]
}

export interface Lineage {
  nodes: LineageNode[]
  edges: LineageEdge[]
}
