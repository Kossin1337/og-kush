import { describe, expect, it } from 'vitest'
import { humanTrials } from '@/components/home/trials'
import { ENTOURAGE_TESTS, VERDICT_RESULT } from '@/components/learn/figureData'
import GuidePicture from '@/components/learn/GuidePicture'
import { findingsFor } from '@/components/terpenes/findings'
import { papers, terpenes } from '@/lib/data'
import { toLibraryEntry } from '@/lib/paperFilters'
import { isFaint, verdictLabel, verdictOn } from '@/lib/paperResult'
import { countResults } from '@/lib/paperSentence'
import { TOPIC_PAGES } from '@/lib/topicPages'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

const library = papers.map(toLibraryEntry)
const resultOfId = new Map(library.map(({ id, result }) => [id, result]))

/** One paper, one verdict: wherever another one shows, the page has to say which outcome it is about. */
describe('one paper, one verdict', () => {
  it('on terpene pages, in the data', () => {
    const silent = terpenes.flatMap(({ id, evidence }) =>
      evidence
        .filter(({ outcome, about, paperIds }) => {
          if (outcome === null || about) return false
          const results = new Set(paperIds.map((paperId) => resultOfId.get(paperId)))
          const agree = results.size === 1 && results.has(outcome)
          return !agree && !(outcome === 'mixed' && results.size > 1)
        })
        .map(({ claim }) => `${id}: ${claim}`),
    )
    expect(silent).toEqual([])
  })

  it('names an outcome only where the verdict differs', () => {
    const needless = terpenes.flatMap(({ id, evidence }) =>
      evidence
        // A paper that shows links only has one verdict for many links, so each claim says which it is about.
        .filter(({ outcome, about, paperIds }) => about && !paperIds.some((paperId) => library.find(({ id }) => id === paperId)?.linkOnly) && paperIds.every((paperId) => resultOfId.get(paperId) === outcome))
        .map(({ claim }) => `${id}: ${claim}`),
    )
    expect(needless).toEqual([])
  })

  it('on terpene pages, as shown', () => {
    const wrong = terpenes.flatMap((terpene) =>
      findingsFor(terpene, papers)
        .filter(({ papers: cited, outcome, about }) => cited.length === 1 && !about && outcome !== 'untested' && outcome !== resultOfId.get(cited[0]!.id))
        .map(({ text }) => `${terpene.id}: ${text}`),
    )
    expect(wrong).toEqual([])
  })

  it('on the home page', () => {
    expect(humanTrials(papers).filter(({ id, result }) => result !== resultOfId.get(id))).toEqual([])
  })

  it('in the entourage guide, apart from papers that also tested something else', () => {
    const differ = ENTOURAGE_TESTS.filter(({ paperId, verdict }) => VERDICT_RESULT[verdict] !== resultOfId.get(paperId))
    // The figure says so next to each of these. "Found an interaction" is never one of them.
    expect(differ.map(({ paperId }) => paperId)).toEqual([
      'wang-2025-cbd-terpenes-sleep',
      'lavigne-2021-cannabimimetic',
      'mcdougall-2022-myrcene-arthritis',
    ])
    expect(differ.filter(({ verdict }) => verdict === 'found')).toEqual([])
  })

  it('on topic pages: every exception is used, and differs from the paper or narrows it to one outcome', () => {
    for (const { id, topic, result, about } of library.flatMap(({ id, outcomes = [] }) => outcomes.map((outcome) => ({ id, ...outcome })))) {
      const page = TOPIC_PAGES.find(({ slug }) => slug === topic)
      expect([id, topic, [...(page?.people ?? []), ...(page?.lab ?? [])].some((study) => study.id === id)]).toEqual([id, topic, true])
      expect(about, `${id} on ${topic}`).toBeTruthy()
      expect(verdictOn(library.find((entry) => entry.id === id)!, topic).result).toBe(result)
    }
  })
})

describe('certainty', () => {
  const wilson = library.find(({ id }) => id === 'wilson-2026-mental-health')!
  it('is said, and looks faint, where the authors are hardly sure', () => {
    const sleep = verdictOn(wilson, 'sleep')
    expect(isFaint(sleep)).toBe(true)
    expect(verdictLabel(sleep)).toBe('Found an effect: insomnia, low certainty')
    expect(verdictLabel(wilson)).toBe('No clear effect, low certainty')
  })
  it('calls an effect small where its authors do', () => {
    const named = (id: string, topic: string) => verdictLabel(verdictOn(library.find((entry) => entry.id === id)!, topic))
    expect(named('wang-2025-cbd-terpenes-sleep', 'sleep')).toBe('Found a very small effect')
    expect(named('wang-2021-chronic-pain', 'pain')).toBe('Found a small effect: chronic pain')
    // Size says nothing about a harm, a null result or a mixed one.
    const sized = library.flatMap(({ id, result, effectSize, outcomes = [] }) => [
      ...(effectSize ? [{ id, result }] : []),
      ...outcomes.filter((outcome) => outcome.effectSize).map((outcome) => ({ id, result: outcome.result })),
    ])
    expect(sized.filter(({ result }) => result !== 'effect')).toEqual([])
  })
  it('never lends the people of a whole paper to one outcome', () => {
    expect(verdictOn(wilson, 'sleep').participants).toBeNull()
  })
  it('takes the people and studies of an outcome from the entry', () => {
    const wrong = papers.flatMap(({ id, finding, limitations, outcomes = [] }) => {
      const text = `${finding} ${limitations}`.replace(/(\d),(\d)/g, '$1$2')
      return outcomes
        .filter(({ participants, studies }) => [participants, studies].some((count) => count && !new RegExp(`\\b${count}\\b`).test(text)))
        .map(({ topic }) => `${id}: ${topic}`)
    })
    expect(wrong).toEqual([])
  })
})

describe('one count', () => {
  it('of safety papers, in the library and in the safety guide', () => {
    const count = countResults(library).find(({ result }) => result === 'safety')!.count
    const picture = renderToStaticMarkup(createElement(GuidePicture, { slug: 'safety-signals' } as never)).replace(/<[^>]+>/g, ' ')
    expect(picture).toContain(`${count} `)
  })
})
