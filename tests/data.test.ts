import { describe, expect, it } from 'vitest'
import { EVIDENCE_ORDER, lineage, papers, strains, terpenes } from '@/lib/data'
import { ancestorsOf } from '@/lib/lineage'
import type { Source } from '@/lib/types'

const ids = (items: { id: string }[]) => items.map(({ id }) => id)
const VERIFICATIONS = ['full-text', 'abstract', 'search-snippet', 'dataset']
const CONFIDENCES = ['documented', 'widely-reported', 'disputed']

const badSources = (sources: Source[]) =>
  sources.filter(
    (s) =>
      !s.title ||
      !/^https?:\/\//.test(s.url) ||
      !['community', 'breeder', 'press', 'academic'].includes(s.sourceType) ||
      !VERIFICATIONS.includes(s.verification),
  )

describe('research data follows docs/research/DATA-CONTRACT.md', () => {
  it.each([
    ['papers', papers],
    ['terpenes', terpenes],
    ['strains', strains],
    ['lineage nodes', lineage.nodes],
  ])('%s have unique kebab-case ids', (_, items) => {
    const all = ids(items)
    expect(all.length).toBeGreaterThan(0)
    expect(new Set(all).size).toBe(all.length)
    expect(all.filter((id) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id))).toEqual([])
  })

  it('papers have known evidence and verification levels, and a way to find them', () => {
    const bad = papers.filter(
      (p) =>
        !EVIDENCE_ORDER.includes(p.evidenceLevel) ||
        !VERIFICATIONS.includes(p.verification) ||
        !(p.doi || p.pmid || p.url) ||
        (p.doi && !/^10\.\d{4,9}\/\S+$/.test(p.doi)) ||
        (p.pmid && !/^\d+$/.test(p.pmid)),
    )
    expect(ids(bad)).toEqual([])
  })

  it('papers do not repeat a DOI', () => {
    const dois = papers.flatMap((p) => p.doi?.toLowerCase() ?? [])
    expect(new Set(dois).size).toBe(dois.length)
  })

  it('every terpene claim cites papers that exist', () => {
    const known = new Set(ids(papers))
    const bad = terpenes.flatMap((t) =>
      t.evidence.filter((e) => e.paperIds.length === 0 || e.paperIds.some((id) => !known.has(id))).map((e) => e.claim),
    )
    expect(bad).toEqual([])
  })

  it('every review says who it covers, and every claim records its outcome', () => {
    const covers = ['people', 'mixed', 'animals-and-cells', null]
    const reviews = papers.filter((p) => /review/.test(p.evidenceLevel) && !covers.includes(p.reviewCovers as never))
    expect(ids(reviews)).toEqual([])
    const outcomes = ['effect', 'null', 'mixed', 'safety', 'measured', null]
    const claims = terpenes.flatMap((t) => t.evidence.filter((e) => !outcomes.includes(e.outcome)).map((e) => e.claim))
    expect(claims).toEqual([])
  })

  it('a claim is never labelled stronger than its best paper', () => {
    const rank = (level: (typeof EVIDENCE_ORDER)[number]) => EVIDENCE_ORDER.indexOf(level)
    const levels = new Map(papers.map((p) => [p.id, p.evidenceLevel]))
    const bad = terpenes.flatMap((t) =>
      t.evidence
        .filter((e) => rank(e.evidenceLevel) < Math.min(...e.paperIds.map((id) => rank(levels.get(id) ?? 'chemistry'))))
        .map((e) => `${t.id}: ${e.claim}`),
    )
    expect(bad).toEqual([])
  })

  it('strain terpene data uses known terpenes and names its source', () => {
    // Some sources say only "pinene"; that is kept as given instead of guessing the isomer.
    const known = new Set([...ids(terpenes), 'pinene'])
    const bad = strains.filter((s) => {
      const used = [...Object.keys(s.terpeneProfile?.values ?? {}), ...(s.dominantTerpenes ?? [])]
      const unsourced =
        (s.terpeneProfile && s.terpeneProfile.sourceIds.length === 0) ||
        (s.dominantTerpenes?.length && !s.dominantSources?.length)
      return unsourced || used.some((id) => !known.has(id))
    })
    expect(ids(bad)).toEqual([])
  })

  it('every measured profile cites a paper in the library', () => {
    const known = new Set(ids(papers))
    const bad = strains.filter((s) => s.terpeneProfile?.sourceIds.some((id) => !known.has(id)))
    expect(ids(bad)).toEqual([])
  })

  it('lineage edges join existing strains, without duplicates or cycles', () => {
    const known = new Set(ids(lineage.nodes))
    const keys = lineage.edges.map((e) => `${e.parent}>${e.child}`)
    expect(new Set(keys).size).toBe(keys.length)
    expect(lineage.edges.filter((e) => !known.has(e.parent) || !known.has(e.child))).toEqual([])
    const cyclic = lineage.edges.filter((e) => ancestorsOf(lineage, e.parent).includes(e.child))
    expect(cyclic).toEqual([])
  })

  it('lineage entries are sourced, rated and on the map when they have coordinates', () => {
    const entries = [...lineage.nodes, ...lineage.edges]
    expect(entries.filter((e) => e.sources.length === 0 || !CONFIDENCES.includes(e.confidence))).toEqual([])
    const offMap = lineage.nodes.filter(
      ({ origin }) => origin?.lat != null && (Math.abs(origin.lat) > 90 || origin.lon == null || Math.abs(origin.lon) > 180),
    )
    expect(ids(offMap)).toEqual([])
  })

  it('THC and CBD figures are ordered, and lab studies say how they were measured', () => {
    const bad = strains.filter(({ cannabinoids: c }) => {
      if (!c) return false
      const ranges = [c.thc, c.cbd, c.thca, c.cbda].filter((range) => range != null)
      return (
        !(c.thc || c.cbd) ||
        c.sources.length === 0 ||
        ranges.some(({ min, max, unit }) => !unit || max < (min ?? 0)) ||
        (c.sources.some(({ sourceType }) => sourceType === 'academic') &&
          (!c.method || c.n === undefined || c.basis === undefined))
      )
    })
    expect(ids(bad)).toEqual([])
  })

  it('smells come with a source, and at most five words', () => {
    const bad = strains.filter(
      ({ aromas, aromaSources }) => aromas && (!aromaSources?.length || aromas.length === 0 || aromas.length > 5),
    )
    expect(ids(bad)).toEqual([])
  })

  it('all sources are well formed', () => {
    const all = [
      ...terpenes.flatMap((t) => t.sources),
      ...strains.flatMap((s) => [
        ...(s.dominantSources ?? []),
        ...(s.aromaSources ?? []),
        ...(s.terpeneProfile?.sources ?? []),
        ...(s.cannabinoids?.sources ?? []),
      ]),
      ...lineage.nodes.flatMap((n) => n.sources),
      ...lineage.edges.flatMap((e) => e.sources),
    ]
    expect(badSources(all)).toEqual([])
  })
})
