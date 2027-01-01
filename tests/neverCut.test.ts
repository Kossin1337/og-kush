import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { inShort } from '@/components/terpenes/inShort'
import { papers, terpenes } from '@/lib/data'
import { wholeSentences } from '@/lib/paperSentence'
import { cannotAnswer, TOPIC_PAGES } from '@/lib/topicPages'

const files = (folder: string, end: RegExp): string[] =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? files(join(folder, entry.name), end) : end.test(entry.name) ? join(folder, entry.name) : [],
  )

describe('findings are never cut', () => {
  it('by a style: no page limits the lines of a text', () => {
    expect(files('src', /\.s?css$/).filter((file) => /line-clamp/.test(readFileSync(file, 'utf8')))).toEqual([])
  })
  it('by a description: it ends with a whole sentence', () => {
    const wrong = papers.flatMap(({ id, plain, finding }) => {
      const text = plain ?? finding
      const shown = wholeSentences(text, 260)
      return shown && text.startsWith(shown) && /[.?!)”]$/.test(shown) ? [] : id
    })
    expect(wrong).toEqual([])
  })
  it('keeps the first sentences that fit', () => {
    expect(wholeSentences('CBD helped. But only 1.5 points, in a small trial.', 20)).toBe('CBD helped.')
    expect(wholeSentences('CBD helped. But only 1.5 points, in a small trial.', 80)).toBe('CBD helped. But only 1.5 points, in a small trial.')
  })
})

describe('what other pages may quote', () => {
  it('has one line for every terpene', () => {
    expect(terpenes.filter(({ id }) => !inShort(id)?.text)).toEqual([])
    expect(inShort('not-a-terpene')).toBeNull()
  })
  it('gives no verdict where nobody studied people, apart from safety', () => {
    const wrong = terpenes.filter(({ id }) => {
      const { human, verdicts } = inShort(id)!
      return human === 'none' && verdicts.some((verdict) => verdict !== 'safety')
    })
    expect(wrong).toEqual([])
  })
  it('names what the library cannot answer on every topic', () => {
    expect(TOPIC_PAGES.filter(({ slug }) => cannotAnswer(slug).length === 0)).toEqual([])
  })
})
