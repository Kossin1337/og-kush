import { describe, expect, it } from 'vitest'
import { buildComparison, EXAMPLE, findingFor } from '@/app/compare/model'
import { findingOf, leadOf } from '@/components/strains/finding'
import { lightOf, litStage, STAGE_INK } from '@/components/strains/light'
import { contrast } from '@/components/terpenes/ink'
import { strains } from '@/lib/data'
import { TERPENE_COLORS } from '@/lib/terpeneColors'

const measured = strains.filter((s) => s.terpeneProfile)
const ranking = strains.filter((s) => !s.terpeneProfile && s.dominantTerpenes?.length)

describe('findings', () => {
  const led = (name: string, ids: string[]) => ({ name, terpenes: ids.map((id) => ({ id, name: id })) })
  it('leads with what two strains share and where they differ', () => {
    const found = findingOf([
      led('Purple', ['caryophyllene', 'ocimene', 'myrcene']),
      led('Diesel', ['limonene', 'caryophyllene', 'myrcene']),
    ])!
    expect(found.headline).toBe('Both hold caryophyllene and myrcene in their top three.')
    expect(found.detail).toBe(
      'In the top three, only Purple has ocimene and only Diesel has limonene. Caryophyllene leads in Purple and limonene in Diesel.',
    )
  })
  it('does not call a terpene missing when a source names fewer than three', () => {
    const { headline, detail } = findingOf([led('A', ['myrcene', 'limonene']), led('B', ['myrcene', 'linalool', 'guaiol'])])!
    expect(headline).not.toMatch(/top three/)
    expect(detail).toBe('Myrcene leads in both.')
  })
  it('never sets an unstated pinene against alpha-pinene', () => {
    const { headline, detail } = findingOf([
      led('A', ['alpha-pinene', 'myrcene', 'guaiol']),
      led('B', ['pinene', 'limonene', 'linalool']),
    ])!
    expect(headline).toBe('Both hold pinene in their top three.')
    expect(detail).not.toMatch(/only . has [^.]*pinene/i)
  })
  it('has one for every pair with terpene data', () => {
    const known = strains.filter((s) => s.terpeneProfile || s.dominantTerpenes?.length).slice(0, 40)
    for (const a of known) for (const b of known) if (a !== b) expect(findingFor([a, b])?.headline).toMatch(/\.$/)
  })
})

describe('the first line', () => {
  const led = (name: string, ids: string[]) => ({ name, terpenes: ids.map((id) => ({ id, name: id })) })
  const big = (...ids: string[][]) => leadOf(ids.map((one, index) => led(String(index), one)), null)?.big
  it('is the overlap where there is one', () => {
    expect(buildComparison(EXAMPLE).lead?.big).toMatch(/^\d+% the same$/)
  })
  it('counts the top three where there are no amounts', () => {
    expect(big(['a', 'b', 'c'], ['c', 'd', 'a'])).toBe('They share 2 of their top 3 terpenes')
    expect(big(['a', 'b', 'c'], ['d', 'e', 'f'])).toBe('They share none of their top 3 terpenes')
    expect(big(['a', 'b', 'c'], ['c', 'b', 'a'])).toBe('They have the same top 3 terpenes')
    expect(big(['a', 'b', 'c'], ['d', 'e', 'f'], ['a', 'b', 'c'])).toBe('No terpene is in the top 3 of all three')
    expect(big(['a', 'b', 'c'], ['a', 'e', 'f'], ['a', 'c', 'f'])).toBe('All three share 1 of their top 3 terpenes')
  })
  it('says why there is no percentage', () => {
    expect(buildComparison(['acdc', 'ak-47']).lead?.text).toMatch(/no percentage/)
    expect(buildComparison(['acdc', 'ak-47', 'afghani']).lead?.text).toMatch(/no two of them/)
    expect(buildComparison(['blue-dream', 'bubba-kush', 'acdc']).lead?.text).toMatch(/only compares two strains.*the one pair/)
  })
  it('does not guess which pinene a source means', () => {
    expect(big(['pinene', 'a', 'b'], ['alpha-pinene', 'a', 'c'])).toBe('They share at least 1 of their top 3 terpenes')
    expect(big(['pinene', 'a', 'b'], ['beta-pinene', 'd', 'c'])).toBe('They may share 1 of their top 3 terpenes')
    expect(big(['alpha-pinene', 'a', 'b'], ['beta-pinene', 'd', 'c'])).toBe('They share none of their top 3 terpenes')
  })
  it('names the leader where a source stops before three', () => {
    expect(big(['a', 'b'], ['a', 'c', 'd'])).toBe('a leads both')
    expect(big(['a', 'b'], ['b', 'a', 'd'])).toBe('Different leaders')
  })
})

describe('buildComparison', () => {
  it('drops unknown and repeated strains and stops at three', () => {
    const [a, b, c, d] = strains.map(({ id }) => id)
    expect(buildComparison([a!, 'no-such-strain', a!, b!, c!, d!]).columns.map(({ id }) => id)).toEqual([a, b, c])
  })
  it('gives rankings a place and never an amount', () => {
    const { rows, pairs, columns } = buildComparison([measured[0]!.id, ranking[0]!.id])
    const cells = rows.map((row) => row.cells[1]!)
    expect(columns[1]!.kind).toBe('ranking')
    expect(cells.some(({ kind }) => kind === 'ranked')).toBe(true)
    expect(cells.some(({ kind }) => kind === 'amount' || kind === 'absent' || kind === 'trace')).toBe(false)
    expect(pairs[0]!.result).toEqual({ score: null, reason: 'not-measured' })
    expect(pairs[0]!.widest).toBeNull()
  })
  it('does not call pinene missing when only its form is unclear', () => {
    const withForms = measured.find(
      (s) => s.terpeneProfile!.values['alpha-pinene'] && s.terpeneProfile!.values['beta-pinene'],
    )!
    const withoutForm = ranking.find((s) => s.dominantTerpenes!.includes('pinene'))!
    const { rows } = buildComparison([withForms.id, withoutForm.id])
    expect(rows.find(({ id }) => id === 'pinene')!.cells[0]).toEqual({ kind: 'see-forms' })
    expect(rows.find(({ id }) => id === 'alpha-pinene')!.cells[1]).toEqual({ kind: 'form-unknown' })
  })
})

describe('the stage of the comparison', () => {
  it('opens on a pair with a score, many samples and two different lights', () => {
    const { columns, pairs } = buildComparison(EXAMPLE)
    expect(pairs[0]!.result.score).toBeGreaterThan(0.4)
    expect(pairs[0]!.result.score).toBeLessThan(0.6)
    expect(columns[0]!.weights!.weights[0]!.id).not.toBe(columns[1]!.weights!.weights[0]!.id)
  })
  it('keeps dark words readable in the light of every terpene', () => {
    for (const id of Object.keys(TERPENE_COLORS)) {
      const { shade, glow } = lightOf(id)
      expect(contrast(shade, STAGE_INK), id).toBeGreaterThanOrEqual(4.9)
      expect(contrast(glow, STAGE_INK), id).toBeGreaterThan(contrast(shade, STAGE_INK))
      for (const other of Object.keys(TERPENE_COLORS)) {
        const stops = litStage([shade, lightOf(other).shade]).match(/#\w{6}/g)!
        for (const color of stops) expect(contrast(color, STAGE_INK), `${id} and ${other}`).toBeGreaterThanOrEqual(4.85)
      }
    }
  })
})
