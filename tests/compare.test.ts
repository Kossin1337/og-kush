import { describe, expect, it } from 'vitest'
import { buildComparison } from '@/app/compare/model'
import { strains } from '@/lib/data'

const measured = strains.filter((s) => s.terpeneProfile)
const ranking = strains.filter((s) => !s.terpeneProfile && s.dominantTerpenes?.length)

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
