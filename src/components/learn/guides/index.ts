import type { Guide, Sourced, Statement } from '../types'
import { entourageEffect } from './entourage-effect'
import { howSolidIsAStudy } from './how-solid-is-a-study'
import { indicaVersusSativa } from './indica-versus-sativa'
import { readATerpeneProfile } from './read-a-terpene-profile'
import { safetySignals } from './safety-signals'
import { whatAreTerpenes } from './what-are-terpenes'
import { ENTOURAGE_TESTS, SIGNALS } from '../figureData'

export const guides: Guide[] = [
  entourageEffect,
  indicaVersusSativa,
  whatAreTerpenes,
  readATerpeneProfile,
  howSolidIsAStudy,
  safetySignals,
]

export const isSourced = (statement: Statement): statement is Sourced => 'cites' in statement

export const statementsOf = (guide: Guide): Statement[] => [
  ...guide.answer,
  ...guide.sections.flatMap(({ blocks }) =>
    blocks.flatMap((block) => (block.type === 'figure' ? [] : block.type === 'myth' ? block.found : block.items)),
  ),
]

/** Papers named inside figures, which carry their own data. */
const FIGURE_PAPERS: Partial<Record<string, string[]>> = {
  'entourage-ledger': ENTOURAGE_TESTS.map(({ paperId }) => paperId),
  signals: SIGNALS.flatMap(({ cites }) => cites),
  'label-quiz': ['fischedick-2017'],
  'profile-reader': ['fischedick-2017'],
  'explained-share': ['watts-2021-labels-genetics'],
}

/** Every paper a guide cites, in order of first use. */
export function citedIds(guide: Guide): string[] {
  const fromText = statementsOf(guide).flatMap((statement) => (isSourced(statement) ? statement.cites : []))
  const fromFigures = guide.sections.flatMap(({ blocks }) =>
    blocks.flatMap((block) => (block.type === 'figure' ? (FIGURE_PAPERS[block.id] ?? []) : [])),
  )
  return [...new Set([...fromText, ...fromFigures])]
}

export const guidesCiting = (paperId: string) => guides.filter((guide) => citedIds(guide).includes(paperId))
