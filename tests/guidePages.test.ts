import { describe, expect, it } from 'vitest'
import { pretendTrials, stackTrials } from '@/components/learn/chance'
import { guides } from '@/components/learn/guides'
import { sentencesOf } from '@/components/learn/types'
import { bloomRadius, seedAt } from '@/components/research/bloom'
import { contrast, fieldOf } from '@/components/terpenes/ink'
import { TERPENE_COLORS } from '@/lib/terpeneColors'

describe('terpene fields', () => {
  it('carry small text at AA contrast in every terpene colour', () => {
    for (const color of Object.values(TERPENE_COLORS)) {
      const { background, ink } = fieldOf(color)
      expect(contrast(background, ink)).toBeGreaterThanOrEqual(4.5)
    }
  })
})

describe('sentences set large in guides', () => {
  it('split without changing the words', () => {
    const text = 'It said “if proven”. Not significant (p = 0.08). “Sativa” did not. Why? Because.'
    expect(sentencesOf(text)).toHaveLength(5)
    expect(sentencesOf(text).join(' ')).toBe(text)
  })

  it('exist in the guide', () => {
    for (const { sections } of guides) {
      for (const block of sections.flatMap(({ blocks }) => blocks)) {
        if (block.type !== 'text' || !block.pull) continue
        const [item, sentence = 0] = block.pull
        const statement = block.items[item]
        expect(statement).toBeDefined()
        expect(sentencesOf(statement && 'cites' in statement ? statement.text : (statement?.note ?? ''))[sentence]).toBeTruthy()
      }
    }
  })
})

describe('evidence blooms', () => {
  it('keep every mark inside the drawing and off its neighbours', () => {
    const seeds = Array.from({ length: 60 }, (_, index) => seedAt(index))
    seeds.forEach(([x, y], index) => {
      expect(Math.hypot(x, y) + 0.42).toBeLessThan(bloomRadius(index + 1))
      for (const [a, b] of seeds.slice(0, index)) expect(Math.hypot(x - a, y - b)).toBeGreaterThan(0.84)
    })
  })
})

describe('pretend trials', () => {
  it('fit the plot at every group size', () => {
    for (let people = 5; people <= 150; people += 1) {
      const highest = Math.max(...stackTrials(pretendTrials(people)).map(({ level }) => level))
      expect(highest).toBeLessThan(18)
    }
  })
})
