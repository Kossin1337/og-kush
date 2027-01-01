import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CROWDS, figureFor, markedIn, onDark, paperFigure, SUBJECT_FIGURE } from '@/components/research/crowds'
import { findingsFor } from '@/components/terpenes/findings'
import { papers, terpenes } from '@/lib/data'
import { type LibraryPaper, subjectOf } from '@/lib/paperFilters'

const NUMBERS: Record<string, number> = { one: 1, three: 3, six: 6, eight: 8, ten: 10, eighty: 80 }
/** Two groups that the entry counts apart. */
const SUMS: Record<string, [number, number]> = {
  'florian-2025-cbd-liver': [151, 50],
  'di-forti-2019-psychosis': [901, 1237],
  'jackson-2016-twins-iq': [789, 2277],
  'zhang-2015-cannabis-lung-cancer': [2159, 2985],
}
const numbersIn = (text: string) => [
  ...[...text.replace(/(\d),(\d{3})/g, '$1$2').matchAll(/\d+(?:\.\d+)?/g)].map(([number]) => Number(number)),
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
  it('never shows a mouse for a study in rats', () => {
    for (const { finding, figure } of all) {
      if (finding.subject !== 'animals') continue
      if (/\brats?\b/i.test(finding.text)) expect(figure.file).toMatch(/rat/)
      if (/\b(mice|mouse)\b/i.test(finding.text)) expect(figure.file).toMatch(/mouse/)
    }
  })
})
