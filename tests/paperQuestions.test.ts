import { describe, expect, it } from 'vitest'
import { papers } from '@/lib/data'
import { groupByQuestion, toLibraryEntry } from '@/lib/paperFilters'
import { AREAS, questionsFor } from '@/lib/paperQuestions'
import { TOPIC_PAGES } from '@/lib/topicPages'

const questions = questionsFor(papers)

describe('papers by question', () => {
  it('files every paper under at least one question', () => {
    const filed = new Set(groupByQuestion(papers.map(toLibraryEntry), questions).flatMap(({ entries }) => entries.map(({ id }) => id)))
    expect(papers.filter(({ id }) => !filed.has(id)).map(({ id }) => id)).toEqual([])
  })
  it('has few leftovers and no empty question', () => {
    expect(questions.find(({ key }) => key === 'rest')?.ids.length ?? 0).toBeLessThan(papers.length / 10)
    expect(questions.filter(({ ids }) => ids.length === 0)).toEqual([])
  })
})

describe('the areas of the library', () => {
  it('give every topic page exactly one place', () => {
    const placed = AREAS.flatMap(({ topics }) => topics)
    expect(new Set(placed).size).toBe(placed.length)
    expect(TOPIC_PAGES.map(({ slug }) => slug).filter((slug) => !placed.includes(slug))).toEqual([])
  })
  it('stand in one piece each, so a heading never comes twice', () => {
    const row = questions.map(({ area }) => area)
    expect(row.filter((area, index) => area !== row[index - 1])).toHaveLength(new Set(row).size)
  })
})
