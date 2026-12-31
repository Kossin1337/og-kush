/** A statement taken from papers. It must name at least one. */
export interface Sourced {
  text: string
  cites: [string, ...string[]]
}

/** Our own definition, advice or arithmetic. Never used for a finding, so it may not contain study numbers. */
export interface Note {
  note: string
}

export type Statement = Sourced | Note

export type FigureId =
  | 'entourage-ledger'
  | 'label-quiz'
  | 'explained-share'
  | 'terpene-sizes'
  | 'tested-matrix'
  | 'profile-reader'
  | 'evidence-ladder'
  | 'chance-simulator'
  | 'signals'

export type Block =
  | { type: 'text'; items: Statement[] }
  | { type: 'list'; items: Statement[] }
  /** A popular claim next to what the papers say. */
  | { type: 'myth'; said: string; found: Statement[] }
  | { type: 'figure'; id: FigureId }

export interface Section {
  heading: string
  blocks: Block[]
}

export interface Guide {
  slug: string
  title: string
  question: string
  /** The whole guide in two or three sentences. */
  answer: Statement[]
  sections: Section[]
  /** Other guides worth reading next. */
  next: string[]
}
