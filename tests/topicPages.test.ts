import { describe, expect, it } from 'vitest'
import { papers } from '@/lib/data'
import { LOOK } from '@/components/research/about/look'
import { WHO } from '@/components/research/about/who'
import { subjectOf } from '@/lib/paperFilters'
import { substanceOf } from '@/lib/paperSubstance'
import { ADDED_UP, isCited, TOOK_PART, TOPIC_PAGES } from '@/lib/topicPages'

const known = new Map(papers.map((paper) => [paper.id, paper]))
const entryText = (id: string) => {
  const paper = known.get(id)
  return `${paper?.title} ${paper?.finding} ${paper?.limitations} ${paper?.year}`
}
const digits = (text: string) => text.replace(/(\d),(\d)/g, '$1$2').match(/\d+(?:\.\d+)?/g) ?? []
const WORDS: Record<string, string> = { 'one woman': '1', three: '3', five: '5', seven: '7' }

describe.each(TOPIC_PAGES.map((page) => [page.slug, page] as const))('topic %s', (slug, page) => {
  const studies = [...page.people, ...page.lab]
  const cited = [...page.answer, ...page.gaps, ...page.safety].filter(isCited)

  it('names papers in the library, each once per list', () => {
    const ids = [...studies.map(({ id }) => id), ...cited.flatMap(({ cites }) => cites)]
    expect(ids.filter((id) => !known.has(id))).toEqual([])
    expect(new Set(studies.map(({ id }) => id)).size).toBe(studies.length)
    expect(studies.length).toBeGreaterThanOrEqual(2)
  })
  it('keeps people apart from animals and cells', () => {
    expect(page.people.filter(({ id }) => subjectOf(known.get(id)!) !== 'people').map(({ id }) => id)).toEqual([])
    expect(page.lab.filter(({ id }) => subjectOf(known.get(id)!) === 'people').map(({ id }) => id)).toEqual([])
  })
  it('repeats only numbers that stand in the papers', () => {
    const lines = [...studies.map(({ id, text }) => ({ text, cites: [id] })), ...cited]
    const wrong = lines.flatMap(({ text, cites }) => {
      const have = new Set(digits(cites.map(entryText).join(' ')))
      return digits(text)
        .filter((number) => !have.has(number))
        .map((number) => `${number} in "${text}"`)
    })
    expect(wrong).toEqual([])
  })
  it('has no numbers in notes without a source', () => {
    expect([...page.answer, ...page.gaps].flatMap((line) => (!isCited(line) && /\d/.test(line.note) ? line.note : []))).toEqual(
      [],
    )
  })
  it('gives no advice, no dose to take and no strain', () => {
    const text = [...studies.map((study) => study.text), ...cited.map((line) => line.text)].join(' ')
    expect(text).not.toMatch(/\b(you should|try |we recommend|best strain|indica|sativa)\b/i)
  })
  it('leads to other topics', () => {
    expect(page.next.filter((next) => next === slug || !TOPIC_PAGES.some((other) => other.slug === next))).toEqual([])
  })
})

describe('participants', () => {
  it('has a number for every study in people it can, and only for those', () => {
    const used = new Set(TOPIC_PAGES.flatMap(({ people }) => people.map(({ id }) => id)))
    expect(Object.keys(TOOK_PART).filter((id) => !used.has(id))).toEqual([])
    expect([...used].filter((id) => !TOOK_PART[id])).toEqual([
      'morrison-2019-cbd-epilepsy-medicines',
      'leung-2020-cud',
      'braun-2024-asco-guideline',
      'vaughn-2021-antidepressants-thc',
    ])
  })
  it('says in whom for every one of them, with numbers from the entry', () => {
    const used = new Set(TOPIC_PAGES.flatMap(({ people }) => people.map(({ id }) => id)))
    expect([...used].filter((id) => !WHO[id])).toEqual([])
    expect(Object.keys(WHO).filter((id) => !used.has(id))).toEqual([])
    const wrong = Object.entries(WHO).flatMap(([id, text]) =>
      digits(text)
        .filter((number) => !new Set(digits(entryText(id))).has(number))
        .map((number) => `${id}: ${number}`),
    )
    expect(wrong).toEqual([])
  })
  it('takes them from the entry', () => {
    const wrong = Object.entries(TOOK_PART).flatMap(([id, { count }]) => {
      const text = entryText(id)
      const have = new Set([
        ...digits(text),
        ...Object.entries(WORDS).flatMap(([word, number]) => (text.toLowerCase().includes(word) ? number : [])),
      ])
      const parts = ADDED_UP[id] ?? [count]
      return parts.reduce((sum, part) => sum + part, 0) === count && parts.every((part) => have.has(String(part)))
        ? []
        : [`${id}: ${count}`]
    })
    expect(wrong).toEqual([])
  })
})

/** Reviews whose whole size stands behind the result we quote, or that are drawn as one sheet. */
const WHOLE_REVIEW = [
  'asbridge-2012-collision',
  'braun-2024-asco-guideline',
  'dold-2023-silexan-meta',
  'donelli-2019-lavender-meta',
  'han-2024-cbd-anxiety',
  'leung-2020-cud',
  'rogeberg-2016-crash-risk',
  'zhang-2015-cannabis-lung-cancer',
]

it('never draws a whole review behind a result that rests on part of it', () => {
  const unchecked = TOPIC_PAGES.flatMap(({ slug, people }) =>
    people
      .map(({ id }) => known.get(id)!)
      .filter(({ evidenceLevel }) => /review/.test(evidenceLevel))
      .filter(({ id, outcomes }) => !WHOLE_REVIEW.includes(id) && !outcomes?.some(({ topic }) => topic === slug))
      .map(({ id }) => `${slug}: ${id}`),
  )
  expect(unchecked).toEqual([])
})

/** Tagged with the topic, but the entry holds no result on it. */
const LEFT_OUT: Record<string, string> = {
  'ikei-2016-pinene-hrv': 'measured the heart, not anxiety',
  'mccartney-2021-impairment': 'the entry gives driving skills, not memory',
  'lavigne-2021-cannabimimetic': 'the entry does not give pain on its own',
  'andre-2024-entourage-review': 'about the entourage effect, the entry gives no result on pain',
}

describe('cannabis and terpenes apart', () => {
  it('has a look for every topic', () => {
    expect(Object.keys(LOOK).sort()).toEqual(TOPIC_PAGES.map(({ slug }) => slug).sort())
  })
  it('says in the answer itself when it leans on a terpene alone', () => {
    const silent = TOPIC_PAGES.flatMap(({ slug, answer }) =>
      answer
        .filter(isCited)
        .filter(({ cites }) => cites.every((id) => substanceOf({ id }) === 'terpene'))
        .filter(({ text }) => !/terpene|eucalyptol|lavender|oil/i.test(text))
        .map(({ text }) => `${slug}: ${text}`),
    )
    expect(silent).toEqual([])
  })
})

it('leaves out no paper that the library files under the same topic', () => {
  const missing = TOPIC_PAGES.flatMap(({ slug, people, lab }) =>
    papers
      .filter((paper) => paper.topics?.includes(slug as never) && !LEFT_OUT[paper.id])
      .filter(({ id }) => ![...people, ...lab].some((study) => study.id === id))
      .map(({ id }) => `${slug}: ${id}`),
  )
  expect(missing).toEqual([])
})
