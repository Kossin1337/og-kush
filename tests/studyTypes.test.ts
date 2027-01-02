import { describe, expect, it } from 'vitest'
import { DESIGN_TYPES, STUDY_TYPES, studyTypeOf } from '@/components/research/studyTypes'
import { EVIDENCE_LABEL, papers } from '@/lib/data'

describe('the standard text about a kind of study', () => {
  it('never says that people did not know their group when the entry says they did', () => {
    const open = papers.filter(({ evidenceLevel, limitations }) => evidenceLevel === 'rct' && /everyone knew their group|open-label|not blinded|unblinded/i.test(limitations ?? ''))
    expect(open.length).toBeGreaterThan(0)
    expect(open.filter((paper) => studyTypeOf(paper) !== DESIGN_TYPES.open).map(({ id }) => id)).toEqual([])
  })
  it('never calls a study observational when researchers gave people something', () => {
    const gave = /taking 2 g|breath(ed|ing)|smell(ed|ing)|inhaling either|patch-tested|drinking|\b(one|single) dose|adding CBD|healthy adults? (taking|who took)|days of CBD|smoked a measured|open-label|without placebo/i
    const wrong = papers.filter(({ evidenceLevel, finding, limitations }) => evidenceLevel === 'observational' && gave.test(`${finding} ${limitations}`))
    expect(wrong.map(({ id }) => id)).toEqual([])
  })
  it('names the ones without a control group, each held against its abstract', () => {
    expect(papers.filter(({ evidenceLevel }) => evidenceLevel === 'uncontrolled').map(({ id }) => id).sort()).toEqual([
      'ahmed-2026-endometriosis-registry',
      'anderson-2021-cbd-citalopram',
      'aronow-1975-angina-smoking',
      'baker-2018-breast-milk',
      'bidwell-2020-concentrates',
      'di-ciano-2024-older-drivers',
      'di-ciano-2026-thinking-after-smoking',
      'engels-2007-cancer-drugs',
      'falk-1990-pinene-uptake',
      'falk-filipsson-1993-limonene-inhalation',
      'filipsson-1996-turpentine-inhalation',
      'flach-2002-thc-glaucoma-program',
      'geffrey-2015-clobazam-children',
      'gilman-2025-cannabis-quitting-vapes',
      'gisch-2026-cbd-defence-cells',
      'gorelick-2013-thc-around-the-clock',
      'herrmann-2015-secondhand-smoke',
      'hofert-2025-hhc-dosing',
      'ittiphakorn-2023-adhd-registry',
      'kaufmann-2023-cbd-users-liver',
      'kiertscher-2018-hepatitis-b-vaccine',
      'maida-2021-leg-ulcers',
      'mcclure-2026-quitting-with-cannabis',
      'michalsen-2024-cineole-cold',
      'miller-2013-limonene-breast',
      'moedinger-2022-bcp-blood-levels',
      'morrison-2019-cbd-epilepsy-medicines',
      'moss-2012-rosemary-cineole-blood',
      'papada-2020-mastic-oil-blood',
      'rizzello-2018-geraniol-ibs',
      'salcedo-2026-cbd-citalopram',
      'so-2025-cbd-tacrolimus',
      'sonderskov-2025-thc-levels-kidney-disease',
      'taylor-2019-cbd-damaged-liver',
      'vigushin-1998-limonene-cancer-phase1',
      'watkins-2021-cbd-healthy-liver',
    ])
    expect(EVIDENCE_LABEL.uncontrolled).toBe('Trial without a control group')
  })
  it('says next to a finding who paid and who could gain, and not among the limits', () => {
    const stake = /\b(shares in|funded by|paid for by|paid for the|employ(s|ees|ed)|worked? for a|patent|sponsored)\b/i
    expect(papers.filter(({ limitations }) => stake.test(limitations ?? '')).map(({ id }) => id)).toEqual([])
  })
  it('keeps the standard text for everything else', () => {
    expect(studyTypeOf({ evidenceLevel: 'rct' })).toBe(STUDY_TYPES.rct)
  })
})
