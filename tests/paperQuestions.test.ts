import { describe, expect, it } from 'vitest'
import { papers } from '@/lib/data'
import { groupByQuestion, toLibraryEntry } from '@/lib/paperFilters'
import { questionsFor } from '@/lib/paperQuestions'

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
