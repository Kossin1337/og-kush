import { describe, expect, it } from 'vitest'
import { findable, findEntries, finds } from '@/lib/textFind'

const entry = (short: string, text: string) => ({ short: findable(short), whole: () => text })
const entries = [entry("Jack Herer Amsterdam 1994", 'Named after an activist.'), entry("Charlotte's Web Colorado 2011", 'Bred for a girl.'), entry('Inzá Tierradentro', 'Grown near Jack Herer, they say.')]

describe('the field on the text page', () => {
  it('finds the beginnings of words in any order, without accents and apostrophes', () => {
    expect(finds('amst jack', entries[0]!.short)).toBe(true)
    expect(finds('charlottes', entries[1]!.short)).toBe(true)
    expect(finds('inza', entries[2]!.short)).toBe(true)
    expect(finds('ster', entries[0]!.short)).toBe(false)
  })

  it('looks into the stories only when no name, place or date matches', () => {
    expect(findEntries('jack', entries)).toEqual({ found: [entries[0]], inText: false })
    expect(findEntries('activist', entries)).toEqual({ found: [entries[0]], inText: true })
    expect(findEntries('zebra', entries).found).toEqual([])
  })
})
