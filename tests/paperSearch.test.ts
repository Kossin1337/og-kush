import { describe, expect, it } from 'vitest'
import { papers } from '@/lib/data'
import { toLibraryEntry } from '@/lib/paperFilters'
import { questionsFor } from '@/lib/paperQuestions'
import { namesIn, readSearch } from '@/lib/paperSearch'
import { NO_FILTERS } from '@/lib/paperFilters'
import { resultSentence } from '@/lib/paperSentence'
import { topicPage } from '@/lib/topicPages'

const entries = papers.map(toLibraryEntry)
const questions = questionsFor(papers)
const names = namesIn(entries)
const search = (query: string) => {
  const { asked, named, matches } = readSearch(query, questions, names)
  const found = entries.filter(matches)
  const heading = resultSentence(found, { ...NO_FILTERS, q: query }, undefined, asked.map((question) => question.heading.toLowerCase()), named)
  return { asked: asked.map(({ key }) => key), ids: found.map(({ id }) => id), heading }
}

describe('a question in the library', () => {
  it.each([
    ['can I drive after smoking', 'driving'],
    ['is it safe to drive tomorrow if I smoked tonight?', 'driving'],
    ['does weed help with sleep', 'sleep'],
    ['does weed cause cancer', 'cancer'],
    ['can I mix weed with antidepressants', 'other-medicines'],
  ])('%s finds our page and every paper on it', (query, slug) => {
    const { asked, ids } = search(query)
    const page = topicPage(slug)!
    expect(asked[0]).toBe(slug)
    expect([...page.people, ...page.lab].filter(({ id }) => !ids.includes(id))).toEqual([])
  })
  it('says what it is about instead of repeating the words', () => {
    expect(search('can I drive after smoking').heading).toMatch(/^\d+ papers on driving$/)
    expect(search('limonene for anxiety').heading).toMatch(/^\d+ papers? on anxiety mentions? “limonene”$/)
  })
  it('narrows a topic by what else is named', () => {
    const all = search('sleep').ids
    const some = search('myrcene and sleep').ids
    expect(some).toContain('do-vale-2002-myrcene')
    expect(some).not.toContain('gilman-2022-card-trial')
    expect(some.length).toBeLessThan(all.length)
  })
  it('still finds plain words, and nothing for words we do not hold', () => {
    expect(search('wishart').ids).toEqual(['wishart-2024-commercial-cannabis'])
    expect(search('qwertz')).toMatchObject({ asked: [], ids: [] })
  })
})
