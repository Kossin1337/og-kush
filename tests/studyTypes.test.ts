import { describe, expect, it } from 'vitest'
import { DESIGN_TYPES, STUDY_TYPES, studyTypeOf } from '@/components/research/studyTypes'
import { papers } from '@/lib/data'

describe('the standard text about a kind of study', () => {
  it('never says that people did not know their group when the entry says they did', () => {
    const open = papers.filter(({ evidenceLevel, limitations }) => evidenceLevel === 'rct' && /everyone knew their group|open-label|not blinded|unblinded/i.test(limitations ?? ''))
    expect(open.length).toBeGreaterThan(0)
    expect(open.filter((paper) => studyTypeOf(paper) !== DESIGN_TYPES.open).map(({ id }) => id)).toEqual([])
  })
  it('never says that nothing was given when the entry says that it was', () => {
    const given = papers.filter(
      ({ evidenceLevel, finding }) => evidenceLevel === 'observational' && /taking 2 g|breathed|people breathing|smelling|inhaling either|patch-tested|drinking/i.test(finding),
    )
    expect(given.length).toBeGreaterThan(3)
    expect(given.filter((paper) => studyTypeOf(paper) === STUDY_TYPES.observational).map(({ id }) => id)).toEqual([])
  })
  it('keeps the standard text for everything else', () => {
    expect(studyTypeOf({ evidenceLevel: 'rct' })).toBe(STUDY_TYPES.rct)
  })
})
