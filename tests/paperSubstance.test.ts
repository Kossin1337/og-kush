import { describe, expect, it } from 'vitest'
import { papers } from '@/lib/data'
import { SUBSTANCE_IDS, substanceOf } from '@/lib/paperSubstance'

const CANNABIS = /cannab|marijuana|hemp|\bTHC\b|tetrahydrocannabinol|nabiximols|dronabinol|nabilone|EVALI|\bCBN\b|\bCBD\b/i
const TERPENE =
  /terpen|entourage|volatile|pinene|limonene|linalool|myrcene|caryophyllene|humulene|ocimene|bisabolol|nerolidol|guaiol|geraniol|cineol|eucalyptol|borneol|camphene|farnesene|terpinolene|lavender|silexan|eucalyptus oil/i
const text = ({ title, finding }: { title: string; finding: string }) => `${title} ${finding}`

describe('substanceOf', () => {
  it('lists only papers in the library, each once', () => {
    const ids = [...SUBSTANCE_IDS.terpene, ...SUBSTANCE_IDS.both]
    expect(ids.filter((id) => !papers.some((paper) => paper.id === id))).toEqual([])
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('calls a paper cannabis only when its title says so, or its finding where the title is silent', () => {
    /** Titles that name a brand, "substance use" or "vaping". */
    const SILENT = ['kolobaric-2024-cbn-melatonin', 'kavia-2010-nabiximols-bladder-ms', 'maas-2006-dexanabinol-head-injury', 'miller-2024-brain-before-first-use', 'lagerberg-2021-relapse-first-year', 'smith-2025-suicidal-thoughts', 'aronow-1975-angina-smoking', 'lopez-sendon-moreno-2016-huntington', 'molina-2018-adhd-young-adults', 'ellington-2020-evali-sources']
    const wrong = papers.filter((paper) => substanceOf(paper) === 'cannabis' && !CANNABIS.test(SILENT.includes(paper.id) ? paper.finding : paper.title))
    expect(wrong.map(({ id }) => id)).toEqual([])
  })
  it('calls a paper terpene or both only when it names one', () => {
    expect(papers.filter((paper) => substanceOf(paper) !== 'cannabis' && !TERPENE.test(text(paper))).map(({ id }) => id)).toEqual([])
    expect(papers.filter((paper) => substanceOf(paper) === 'both' && !CANNABIS.test(text(paper))).map(({ id }) => id)).toEqual([])
  })
  it('never counts a trial of a terpene given to people as cannabis', () => {
    const trials = papers.filter(({ evidenceLevel, terpenes }) => evidenceLevel === 'rct' && terpenes.length > 0)
    expect(trials.filter((paper) => substanceOf(paper) === 'cannabis').map(({ id }) => id)).toEqual([])
  })
})
