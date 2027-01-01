import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CROWDS, figureFor, markedIn } from '@/components/terpenes/crowds'
import { findingsFor } from '@/components/terpenes/findings'
import { papers, terpenes } from '@/lib/data'
import type { LibraryPaper } from '@/lib/paperFilters'

const NUMBERS: Record<string, number> = { three: 3, ten: 10 }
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
  it('only counts people that the entry of the paper counts', () => {
    for (const [id, crowd] of Object.entries(CROWDS)) {
      const own = papers.find((paper) => paper.id === id)
      const claims = all.filter(({ finding }) => finding.papers[0]?.id === id).map(({ finding }) => finding.text)
      const said = numbersIn([own!.plain, own!.finding, ...claims].join(' '))
      for (const number of [crowd.n, crowd.marked, ...Object.values(crowd.share ?? {})]) {
        if (number !== null && number !== undefined) expect(said, id).toContain(number)
      }
      if (crowd.n !== null) for (const terpene of Object.keys(crowd.share ?? {})) expect(markedIn(crowd, terpene)).toBeLessThan(crowd.n)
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
