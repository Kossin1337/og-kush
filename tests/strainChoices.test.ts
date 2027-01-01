import { describe, expect, it } from 'vitest'
import { strains } from '@/lib/data'
import { searchStrains } from '@/lib/search'
import { similarity } from '@/lib/similarity'
import { byScore, strainChoices } from '@/lib/strainChoices'

const choices = strainChoices(strains)

describe('strainChoices', () => {
  it('offers every strain once, by name', () => {
    expect(choices).toHaveLength(strains.length)
    expect(choices.map(({ name }) => name)).toEqual(choices.map(({ name }) => name).sort((a, b) => a.localeCompare(b, 'en')))
  })

  it('finds a strain by nickname and by a near spelling', () => {
    expect(searchStrains(choices, 'cookies').map(({ id }) => id)).toContain('girl-scout-cookies')
    expect(searchStrains(choices, 'gorila')[0]?.id).toBe('gorilla-glue-4')
  })
})

describe('byScore', () => {
  const og = strains.find(({ id }) => id === 'og-kush')!
  const scored = new Set(strains.filter((strain) => similarity(og, strain).score !== null).map(({ id }) => id))
  const marked = byScore(choices, (id) => scored.has(id), 'OG Kush')

  it('keeps every strain and puts those with a score first', () => {
    expect(marked).toHaveLength(choices.length)
    expect(marked.slice(0, scored.size).every(({ id }) => scored.has(id))).toBe(true)
    expect(marked.slice(scored.size).some(({ id }) => scored.has(id))).toBe(false)
  })

  it('says which is which', () => {
    expect(new Set(marked.map(({ group }) => group))).toEqual(new Set(['Can be scored with OG Kush', 'No score with OG Kush, only side by side']))
  })
})
