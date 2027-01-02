/** Mirrors docs/research/DATA-CONTRACT.md. */
export type Verification = 'full-text' | 'abstract' | 'search-snippet' | 'dataset'
export type SourceType = 'community' | 'breeder' | 'press' | 'academic'
export type EvidenceLevel =
  | 'systematic-review'
  | 'rct'
  | 'observational'
  /** People were given the substance, and nobody was there to compare them with but themselves. */
  | 'uncontrolled'
  /** People smelled something or had it on their skin, and their response was recorded. */
  | 'reaction-test'
  | 'case-report'
  | 'animal'
  | 'in-vitro'
  | 'review'
  | 'chemistry'
/** What a claim's cited studies showed. `null` as a value means tested and not found. */
export type ClaimOutcome = 'effect' | 'null' | 'mixed' | 'safety' | 'measured'
export type Confidence = 'documented' | 'widely-reported' | 'disputed'

export interface Source {
  title: string
  url: string
  sourceType: SourceType
  verification: Verification
  /** False when we read the page and it is related, but does not say the claim itself. Such a page never counts as proof. */
  states?: false
}

export type Certainty = 'high' | 'moderate' | 'low' | 'very-low'

/** How large an effect is, in the authors' own words. Only for effects that are small, so nobody reads them as more. */
export type EffectSize = 'small' | 'very-small'
export interface PaperOutcome {
  /** Slug of the topic page. */
  topic: string
  result: 'safety' | 'null' | 'mixed' | 'effect' | 'measured'
  /** The outcome in a few words: "insomnia". */
  about: string
  /** People in this outcome alone, null when our sources do not say. */
  participants: number | null
  /** How many of a review's studies were pooled for this outcome, where only that is known. */
  studies?: number
  certainty?: Certainty
  effectSize?: EffectSize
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
  topics?: string[]
  /** Reviews only: who the collected studies were about. Null when the source does not make it clear. */
  reviewCovers?: 'people' | 'mixed' | 'animals-and-cells' | null
  finding: string
  /** The finding in everyday words, where `finding` needs technical ones. Says nothing that `finding` does not. */
  plain?: string
  /** How sure the authors are of their main result, where they rate it. */
  certainty?: Certainty
  /** Where the authors call their main effect small. */
  effectSize?: EffectSize
  /** Papers that answer several questions: the verdict on one of them, for that topic's page. */
  outcomes?: PaperOutcome[]
  limitations: string | null
  /** Who paid, and which authors could gain from the result. Shown next to the finding, wherever there is room for one. */
  interests?: string
  /** Shows that two things occur together and could not show more, so an effect is never named. */
  linkOnly?: true
  /** Main figures with the range the authors give, copied from the abstract. `times`: risk, odds or hazard ratio, or how many times the amount. `percent`: out of a hundred, or percentage points. The range is the 95% one unless `level` says otherwise. */
  ranges?: { of: string; unit: 'times' | 'percent'; value: number; low: number; high: number; level?: 90 }[]
  /** A published correction of which we could read only the title. */
  unreadErratum?: { pmid: string; title: string }
  /** A randomized trial in which everyone knew their group. */
  design?: 'open'
  /** What we could and could not confirm. About our reading, where `limitations` are about the study. */
  checkNote?: string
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
  /** One plain sentence for lists: the finding closest to people. Names the species, and says no more than `evidence`. */
  short?: { text: string; paperIds: string[] }
  evidence: {
    claim: string
    evidenceLevel: EvidenceLevel
    paperIds: string[]
    /** JSON null when nothing was tested, as in a review that found no studies. */
    outcome: ClaimOutcome | null
    /** The one outcome this claim is about, when its verdict differs from that of the whole paper. */
    about?: string
    /** The people or animals got a mix, such as an essential oil, so the result is not about this terpene alone. */
    mixture?: true
  }[]
  sources: Source[]
}

export interface TerpeneProfile {
  unit: string
  n: number | null
  method: string | null
  values: Record<string, number>
  sourceIds: string[]
  /** Standard deviation per terpene, when the source gives it. */
  spread?: Record<string, number>
  sources?: Source[]
  verification: Verification
}

/** `min` is null when the source gives only an upper limit; equal min and max mean one reported figure. */
export interface CannabinoidRange {
  min: number | null
  max: number
  unit: string
}

export interface Cannabinoids {
  thc: CannabinoidRange | null
  cbd: CannabinoidRange | null
  /** The acid forms, which heat turns into THC and CBD. Only when the source lists them apart. */
  thca?: CannabinoidRange
  cbda?: CannabinoidRange
  /** `total`: `thc` and `cbd` include their acid forms. Null when the source does not say so. */
  basis?: 'total' | null
  /** Flower samples or plants tested, never repeat tests. Null when the source does not say. */
  n?: number | null
  method?: string | null
  sources: Source[]
}

export interface Strain {
  id: string
  name: string
  aliases: string[]
  type: string | null
  terpeneProfile: TerpeneProfile | null
  /** The same name, measured by somebody else. */
  otherProfiles?: (TerpeneProfile & { note: string })[]
  dominantTerpenes?: string[]
  dominantSources?: Source[]
  aromas?: string[]
  aromaSources?: Source[]
  cannabinoids: Cannabinoids | null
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
