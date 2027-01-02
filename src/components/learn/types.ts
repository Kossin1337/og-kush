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

/** The sentences of a text. The words stay as they are. */
export const sentencesOf = (text: string): string[] => text.split(/(?<=[.?!][”"]?)\s+(?=[“"]?[A-Z])/)

/** What a sentence that starts like this is about stands in the one before it, so the two stay together. */
const LEANS_ON = /^(They|It|These|Those|That|This|There|Its|Their|Both|Most of it|The same)\b/

/** A long text in paragraphs of whole sentences. A short one stays in one piece, and the last paragraph is never a few lone words. */
export function paragraphsOf(text: string, length = 190): string[] {
  const paragraphs: string[] = []
  let left = text.length
  for (const sentence of sentencesOf(text)) {
    const last = paragraphs.at(-1)
    if (last === undefined || (last.length >= length && left >= length / 2 && !LEANS_ON.test(sentence))) paragraphs.push(sentence)
    else paragraphs[paragraphs.length - 1] = `${last} ${sentence}`
    left -= sentence.length + 1
  }
  return paragraphs
}

export type Block =
  /**
   * `pull` is the part set large: which item, and which of its sentences (all of them if left out).
   * Never pull a claim away from the caveat that belongs to it.
   */
  | { type: 'text'; items: Statement[]; pull?: [item: number, sentence?: number] }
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
