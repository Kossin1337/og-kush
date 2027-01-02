import { expect, it } from 'vitest'
import retractions from '@data/retractions.json'
import { papers } from '@/lib/data'

const byId = new Map(papers.map((paper) => [paper.id, paper]))

it('holds no retracted or doubted paper', () => {
  expect([...retractions.retracted, ...retractions.doubted]).toEqual([])
})

/** A new paper has to be asked about: run `node scripts/papers/retractions.mjs`. */
it('has asked PubMed about every paper it lists', () => {
  expect(retractions.papers).toBe(papers.filter(({ pmid }) => pmid).length)
  for (const { id } of retractions.corrections) expect(byId.has(id), id).toBe(true)
})

/** Changes nothing a reader sees: the licence of the article. */
const TRIVIAL = ['florian-2025-cbd-liver']

it('says something about every correction', () => {
  for (const { id, notice } of retractions.corrections) {
    if (TRIVIAL.includes(id)) continue
    const { checkNote, unreadErratum, interests, limitations, finding } = byId.get(id)!
    if (unreadErratum) expect(unreadErratum.pmid, id).toBe(notice)
    else expect([checkNote, interests, limitations, finding].join(' '), id).toMatch(/correct/i)
  }
  const listed = new Set(retractions.corrections.map(({ id }) => id))
  expect(papers.filter(({ id, unreadErratum }) => unreadErratum && !listed.has(id)).map(({ id }) => id)).toEqual([])
})
