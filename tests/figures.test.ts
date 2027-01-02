import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CROWDS, figureFor, markedIn, onDark, paperFigure, SUBJECT_FIGURE, TOGETHER } from '@/components/research/crowds'
import { researchFor } from '@/components/strains/research/studies'
import { findingsFor } from '@/components/terpenes/findings'
import { papers, terpenes } from '@/lib/data'
import { type LibraryPaper, subjectOf } from '@/lib/paperFilters'

const NUMBERS: Record<string, number> = { one: 1, three: 3, six: 6, seven: 7, four: 4, eight: 8, ten: 10, eighty: 80 }
/** Two groups that the entry counts apart. */
const SUMS: Record<string, [number, number]> = {
  'alvina-2026-cirrhosis-use-disorder': [46168, 46168],
  'fakhoury-2025-alcohol-liver-disease': [33114, 33114],
  'gillham-2026-cbd-doping-test': [31, 5],
  'molina-2018-adhd-young-adults': [547, 258],
  'florian-2025-cbd-liver': [151, 50],
  'di-forti-2019-psychosis': [901, 1237],
  'jackson-2016-twins-iq': [789, 2277],
  'zhang-2015-cannabis-lung-cancer': [2159, 2985],
  'blount-2020-evali-vitamin-e': [51, 99],
  'bogenschutz-2026-cbd-alcohol-ptsd': [27, 30],
  'subbaraman-2018-alcohol-treatment': [206, 999],
  'ishrat-2026-dementia-risk': [15841, 49006],
  'harlow-2021-fathers-miscarriage': [1535, 1535],
  'potnuru-2023-surgery-complications': [6211, 6211],
  'zhang-2021-surgery-outcomes': [524, 1152],
  'duval-2025-thc-eggs': [51, 101],
  'moller-2021-silexan-driving': [50, 25],
  'vigushin-1998-limonene-cancer-phase1': [32, 10],
  'wachtel-2002-thc-vs-marijuana': [12, 13],
}
const numbersIn = (text: string) => [
  ...[...text.replace(/(\d),(?=\d{3})/g, '$1').matchAll(/\d+(?:\.\d+)?/g)].map(([number]) => Number(number)),
  ...Object.entries(NUMBERS).flatMap(([word, n]) => (new RegExp(`\\b${word}\\b`, 'i').test(text) ? [n] : [])),
]
const all = terpenes.flatMap((terpene) =>
  findingsFor(terpene, papers as LibraryPaper[]).map((finding) => ({ finding, terpene: terpene.id, figure: figureFor(finding, terpene.id) })),
)

describe('figures beside the evidence', () => {
  it('has a crowd for every finding in people, and a picture of it (rerun scripts/blooms/figures.mjs if not)', () => {
    for (const { finding, figure, terpene } of all) {
      if (finding.subject === 'people') expect(figure.file, `${terpene}: ${finding.text}`).not.toBeNull()
      if (figure.file) expect(existsSync(`public/figures/${figure.file}.webp`), figure.file).toBe(true)
    }
  })
  it('has a picture for every paper and every kind of study', () => {
    for (const paper of papers as LibraryPaper[]) {
      const { file } = paperFigure(paper)
      expect(existsSync(`public/figures/${file}.webp`), `${paper.id}: ${file}`).toBe(true)
    }
    for (const file of [...Object.values(SUBJECT_FIGURE), onDark('people')]) expect(existsSync(`public/figures/${file}.webp`), file).toBe(true)
  })
  it('only counts people that the entry of the paper counts', () => {
    for (const [id, crowd] of Object.entries(CROWDS)) {
      const own = papers.find((paper) => paper.id === id)
      expect(own, id).toBeDefined()
      const said = numbersIn([own!.plain, own!.finding, own!.limitations].join(' '))
      const sum = SUMS[id]
      if (sum) {
        expect(sum[0] + sum[1], id).toBe(crowd.n)
        for (const part of sum) expect(said, id).toContain(part)
      }
      const shares = typeof crowd.share === 'object' ? Object.values(crowd.share) : [crowd.share]
      for (const number of [sum ? undefined : crowd.n, crowd.marked, ...shares]) {
        if (number !== null && number !== undefined) expect(said, id).toContain(number)
      }
      if (crowd.n) expect(markedIn(crowd, 'limonene'), id).toBeLessThan(crowd.n)
    }
  })
  it('counts the people of every trial, or says that the summary does not', () => {
    const trials = papers.filter((paper) => ['rct', 'uncontrolled', 'reaction-test', 'case-report'].includes(paper.evidenceLevel))
    expect(trials.filter((paper) => subjectOf(paper) === 'people' && !CROWDS[paper.id]).map(({ id }) => id)).toEqual([])
  })
  it('never shows one person where the summary does not say how many took part', () => {
    const unknown = papers.filter(({ id }) => CROWDS[id]?.n === null) as LibraryPaper[]
    expect(unknown.length).toBeGreaterThan(0)
    for (const { file, people } of [...unknown.map(paperFigure), ...all.filter(({ finding }) => CROWDS[finding.papers[0]?.id ?? '']?.n === null).map(({ figure }) => figure)]) {
      expect(file).toBe(SUBJECT_FIGURE.reviews)
      expect(people).toBeUndefined()
    }
  })
  it('words a report and the review of all such reports the same on terpene and strain pages', () => {
    for (const [ids, text] of Object.entries(TOGETHER)) {
      expect(all.find(({ finding }) => finding.papers.map(({ id }) => id).join() === ids)!.figure.caption).toBe(text)
      expect(researchFor(['linalool']).bands[0]!.people.map(({ size }) => size)).toContain(text)
      const said = numbersIn(ids.split(',').map((id) => papers.find((paper) => paper.id === id)!.finding).join(' '))
      for (const number of numbersIn(text)) expect(said).toContain(number)
    }
  })
  it('never shows a mouse for a study in rats', () => {
    for (const { finding, figure } of all) {
      if (finding.subject !== 'animals') continue
      if (/\brats?\b/i.test(finding.text)) expect(figure.file).toMatch(/rat/)
      if (/\b(mice|mouse)\b/i.test(finding.text)) expect(figure.file).toMatch(/mouse/)
    }
  })
})
