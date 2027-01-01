import { buildComparison } from '@/app/compare/model'
import { distinctCaveats, otherNames, shortName, testedInPeople } from '@/components/strains/facts'
import { sharedTop } from '@/components/strains/shared'
import { buildGalaxy } from '@/lib/galaxy'
import { evidenceOf, UNCHECKED } from '@/lib/strainEvidence'
import { joinBlooms } from '@/components/strains/petals/joint'
import { barPose, createPose } from '@/components/strains/petals/pose'
import { buildTerpeneCells, CELLS, isSesquiterpene } from '@/components/three/terpeneMapping'
import { potencyNotes, potencyOf, testedText } from '@/lib/potency'
import { describe, expect, it } from 'vitest'
import { strains, terpenes } from '@/lib/data'
import { mostSimilar, sameOrder, similarity } from '@/lib/similarity'
import { toCard } from '@/lib/strainCards'
import {
  filterOptions,
  filterRows,
  filtersToQuery,
  leadCounts,
  NO_FILTERS,
  parseFilters,
  matchedNickname,
  rowToCard,
  shareOf,
  smellCounts,
  toRow,
  type StrainFilters,
} from '@/lib/strainFilters'
import {
  aromaOf,
  basisOf,
  cannabinoidText,
  caveats,
  measurement,
  percentText,
  terpeneStatus,
} from '@/lib/strainTerpenes'
import type { Strain, TerpeneProfile } from '@/lib/types'

const strain = (id: string, extra: Partial<Strain> = {}): Strain => ({
  id,
  name: id,
  aliases: [],
  type: null,
  terpeneProfile: null,
  cannabinoids: null,
  notes: null,
  ...extra,
})

const lab = (
  id: string,
  values: Record<string, number>,
  notes: string | null = null,
  profile: Partial<TerpeneProfile> = {},
) =>
  strain(id, {
    notes,
    terpeneProfile: {
      unit: 'mg/g',
      n: 3,
      method: 'GC-FID',
      values,
      sourceIds: ['p'],
      verification: 'abstract',
      ...profile,
    },
  })

const ranked = (id: string, order: string[], extra: Partial<Strain> = {}) =>
  strain(id, { dominantTerpenes: order, ...extra })

const BASE = { myrcene: 4, limonene: 3, linalool: 1, humulene: 1, 'beta-caryophyllene': 1 }

describe('measurement', () => {
  const notes =
    'All samples came from one shop. Below limit of quantification (<0.4 mg/g): alpha-pinene, linalool. Not detected: ocimene, selina-3-7-11-diene. ' +
    "Another study (Smith et al. 2022) disagrees. Type is Leafly's label, not a chemical class."
  const sample = lab('a', { myrcene: 3, limonene: 1, guaiol: 0 }, notes, { unit: 'ug/g', spread: { myrcene: 0.5 } })

  it('gives shares, spread and a readable unit', () => {
    const result = measurement(sample)
    expect(result?.unit).toBe('µg/g')
    expect(result?.readings).toEqual([
      { id: 'myrcene', value: 3, share: 0.75, sd: 0.5 },
      { id: 'limonene', value: 1, share: 0.25, sd: null },
    ])
  })
  it('separates "too little", "not found" and "no data"', () => {
    expect(terpeneStatus(sample, 'linalool')).toEqual({ kind: 'trace' })
    expect(terpeneStatus(sample, 'ocimene')).toEqual({ kind: 'absent' })
    expect(terpeneStatus(sample, 'selina-3-7-11-diene')).toEqual({ kind: 'absent' })
    expect(terpeneStatus(sample, 'guaiol')).toEqual({ kind: 'absent' })
    expect(terpeneStatus(sample, 'nerolidol')).toEqual({ kind: 'unknown' })
  })
  it('never turns a ranking into a measurement', () => {
    const order = ranked('r', ['myrcene', 'pinene'])
    expect(measurement(order)).toBeNull()
    expect(terpeneStatus(order, 'pinene')).toEqual({ kind: 'ranked', place: 2 })
    expect(terpeneStatus(order, 'limonene')).toEqual({ kind: 'unknown' })
  })
  it('keeps the notes that the page does not show elsewhere', () => {
    expect(caveats(notes)).toEqual(['All samples came from one shop.', 'Another study (Smith et al. 2022) disagrees.'])
  })
  it('reads every non-detection sentence in the data as terpene ids', () => {
    const known = new Set(terpenes.map(({ id }) => id))
    for (const entry of strains) {
      const result = measurement(entry)
      if (!result) continue
      const listed = [...result.trace, ...result.absent]
      expect(
        listed.filter((id) => !known.has(id)),
        entry.id,
      ).toEqual([])
      expect(/Not detected:|Below limit of quantification/.test(entry.notes ?? ''), entry.id).toBe(listed.length > 0)
      expect(
        listed.filter((id) => result.readings.some((r) => r.id === id)),
        entry.id,
      ).toEqual([])
    }
  })
})

describe('text helpers', () => {
  it('prints cannabinoid limits, ranges and single figures differently', () => {
    const unit = '% by weight'
    expect(cannabinoidText({ min: 17, max: 25, unit })).toBe('17 to 25% by weight')
    expect(cannabinoidText({ min: null, max: 1, unit })).toBe('up to 1% by weight')
    expect(cannabinoidText({ min: 16, max: 16, unit })).toBe('16% by weight')
  })
  it('does not print a trace as zero', () => {
    expect([0, 0.001, 0.006, 0.5].map(percentText)).toEqual(['0%', 'under 1%', '1%', '50%'])
  })
  it('gives unspecified pinene only the words both forms share', () => {
    const list = [
      { id: 'alpha-pinene', aroma: ['pine', 'turpentine'] },
      { id: 'beta-pinene', aroma: ['woody', 'pine'] },
    ]
    expect(aromaOf(list, 'pinene')).toEqual(['pine'])
  })
})

describe('similarity', () => {
  it('ignores the unit and the total amount', () => {
    const inMicrograms = lab('b', Object.fromEntries(Object.entries(BASE).map(([id, v]) => [id, v * 730])), null, {
      unit: 'ug/g',
    })
    expect(similarity(lab('a', BASE), inMicrograms).score).toBeCloseTo(1)
  })
  it('is the shared part of both profiles, in either direction', () => {
    const a = lab('a', BASE)
    const b = lab('b', { ...BASE, myrcene: 1, limonene: 6 })
    expect(similarity(a, b).score).toBeCloseTo(0.7)
    expect(similarity(b, a).score).toBeCloseTo(0.7)
  })
  it('counts a listed non-detection as zero', () => {
    const a = lab('a', { ...BASE, terpinolene: 10 })
    const b = lab('b', BASE, 'Not detected: terpinolene.')
    expect(similarity(a, b).score).toBeCloseTo(0.5)
  })
  it('gives no score when an untested terpene is a large part of the other profile', () => {
    const result = similarity(lab('a', { ...BASE, terpinolene: 10 }), lab('b', BASE))
    expect(result).toEqual({ score: null, reason: 'too-little-in-common' })
  })
  it('leaves out a small untested terpene and renormalises', () => {
    const result = similarity(lab('a', { ...BASE, bisabolol: 1 }), lab('b', BASE))
    expect(result.score).toBeCloseTo(1)
    expect(result).toMatchObject({ leftOut: ['bisabolol'] })
  })
  it('never scores rankings', () => {
    const order = ranked('r', ['myrcene', 'limonene', 'linalool'])
    expect(similarity(order, order)).toEqual({ score: null, reason: 'not-measured' })
    expect(similarity(lab('a', BASE), order).score).toBeNull()
    expect(mostSimilar(order, [lab('a', BASE)])).toEqual([])
  })
  it('does not mix flower amounts, detector signal and extracts', () => {
    const signal = lab('s', BASE, null, { unit: '% peak area' })
    const rosin = lab('x', BASE, null, { method: 'Rosin extract' })
    expect([lab('a', BASE), signal, rosin].map((s) => basisOf(s.terpeneProfile!))).toEqual([
      'flower',
      'signal',
      'extract',
    ])
    expect(similarity(lab('a', BASE), signal)).toEqual({ score: null, reason: 'different-basis' })
    expect(similarity(signal, rosin).score).toBeNull()
    expect(similarity(signal, lab('t', BASE, null, { unit: '% peak area' })).score).toBeCloseTo(1)
  })
  it('holds for every pair in the data', () => {
    for (const a of strains) {
      for (const b of strains) {
        const { score } = similarity(a, b)
        if (score === null) continue
        expect(a.terpeneProfile && b.terpeneProfile).toBeTruthy()
        expect(score).toBeGreaterThanOrEqual(0)
        expect(score).toBeLessThanOrEqual(1)
        if (a === b) expect(score).toBeCloseTo(1)
      }
    }
  })
  it('lists rankings with the same order without a number', () => {
    const list = [ranked('a', ['x', 'y']), ranked('b', ['x', 'y']), ranked('c', ['y', 'x']), lab('d', { x: 2, y: 1 })]
    expect(sameOrder(list[0]!, list).map(({ id }) => id)).toEqual(['b'])
  })
})

describe('strain list', () => {
  const rows = [
    lab('blue', { myrcene: 6, limonene: 4 }),
    lab('amber', { limonene: 9, myrcene: 1 }, null, { n: 12 }),
    ranked('cloud', ['myrcene', 'pinene'], { type: 'indica', aromas: ['fuel'] }),
    ranked('dune', ['pinene', 'limonene'], { type: 'sativa' }),
  ].map((entry) => toRow(entry, terpenes))
  const ids = (change: Partial<StrainFilters>) => filterRows(rows, { ...NO_FILTERS, ...change }).map(({ id }) => id)

  it('opens with the best measured strains', () => {
    expect(ids({})).toEqual(['amber', 'blue', 'cloud', 'dune'])
    const all = filterRows(
      strains.map((entry) => toRow(entry, terpenes)),
      NO_FILTERS,
    )
    const firstRanking = all.findIndex(({ kind }) => kind !== 'measured')
    expect(all.slice(firstRanking).every(({ kind }) => kind !== 'measured')).toBe(true)
  })
  it('puts names that start with the query first', () => {
    const named = [lab('sour cloud', BASE, null, { n: 30 }), ranked('cloud', ['myrcene'])].map((s) =>
      toRow(s, terpenes),
    )
    expect(filterRows(named, { ...NO_FILTERS, q: 'cloud' }).map(({ id }) => id)).toEqual(['cloud', 'sour cloud'])
  })
  it('makes the same card as the rest of the site, and always shows the terpene asked for', () => {
    for (const entry of strains) expect(rowToCard(toRow(entry, terpenes))).toEqual(toCard(entry, terpenes))
    const row = toRow(lab('a', { myrcene: 5, limonene: 4, humulene: 3, linalool: 1 }), terpenes)
    expect(rowToCard(row, 'linalool').top.map(({ id }) => id)).toEqual(['myrcene', 'limonene', 'linalool'])
    expect(rowToCard(row, 'guaiol')).toEqual(rowToCard(row))
  })
  it('filters by leading and by any terpene', () => {
    expect(ids({ lead: 'myrcene' })).toEqual(['blue', 'cloud'])
    expect(ids({ has: 'limonene' })).toEqual(['amber', 'blue', 'dune'])
    expect(ids({ has: 'any-pinene' })).toEqual(['cloud', 'dune'])
    expect(ids({ has: 'alpha-pinene' })).toEqual([])
  })
  it('keeps the smell of a strain apart from the smell of its terpenes', () => {
    expect(ids({ aroma: 'fuel' })).toEqual(['cloud'])
    expect(ids({ aroma: 'citrus' })).toEqual([])
    expect(ids({ aroma: 'terpene-citrus' })).toEqual(['amber', 'blue', 'dune'])
    expect(smellCounts(rows)).toEqual([{ word: 'fuel', count: 1 }])
  })
  it('filters by data kind and label, including unlabelled strains', () => {
    expect(ids({ kind: 'ranking' })).toEqual(['cloud', 'dune'])
    expect(ids({ type: 'none' })).toEqual(['amber', 'blue'])
    expect(ids({ type: 'indica', has: 'limonene' })).toEqual([])
  })
  it('sorts by share with rankings after measurements', () => {
    expect(ids({ sort: 'share', has: 'limonene' })).toEqual(['amber', 'blue', 'dune'])
    expect(ids({ sort: 'share' })).toEqual(['amber', 'blue', 'cloud', 'dune'])
    expect(ids({ sort: 'samples' })[0]).toBe('amber')
    expect(shareOf(rows[2]!, 'myrcene')).toBeNull()
  })
  it('groups by leading terpene, most common first', () => {
    expect(leadCounts(rows).map(({ id, count }) => [id, count])).toEqual([
      ['myrcene', 2],
      ['limonene', 1],
      ['pinene', 1],
    ])
    expect(ids({ sort: 'lead' })).toEqual(['blue', 'cloud', 'amber', 'dune'])
  })
  it('survives a round trip through the address', () => {
    const filters: StrainFilters = {
      ...NO_FILTERS,
      q: 'og kush',
      has: 'any-pinene',
      aroma: 'terpene-citrus',
      sort: 'share',
      view: 'list',
    }
    expect(parseFilters(new URLSearchParams(filtersToQuery(filters)))).toEqual(filters)
    expect(filtersToQuery(NO_FILTERS)).toBe('')
    expect(parseFilters(new URLSearchParams('sort=nonsense&view=x'))).toEqual(NO_FILTERS)
  })
  it('offers only choices that match something', () => {
    const all = strains.map((entry) => toRow(entry, terpenes))
    const options = filterOptions(all)
    for (const [key, list] of [
      ['has', options.has],
      ['aroma', options.aroma],
      ['type', options.type],
    ] as const) {
      for (const { value } of list) {
        expect(filterRows(all, { ...NO_FILTERS, [key]: value }).length, `${key}=${value}`).toBeGreaterThan(0)
      }
    }
  })
})

describe('3D form', () => {
  it('draws every C15 terpene in the data as a sesquiterpene, and no other', () => {
    const wrong = terpenes.filter((t) => isSesquiterpene(t.id) !== /^sesqui/.test(t.class ?? '')).map((t) => t.id)
    expect(wrong).toEqual([])
  })
})

describe('facts in words', () => {
  it('leaves out other names that only repeat the name', () => {
    expect(
      otherNames({ name: 'MAC (Miracle Alien Cookies)', aliases: ['MAC', 'Miracle Alien Cookies'] }),
    ).toEqual([])
    expect(otherNames({ name: 'ACDC', aliases: ['AC/DC'] })).toEqual([])
    expect(otherNames({ name: 'Sour Diesel', aliases: ['Sour D'] })).toEqual(['Sour D'])
  })
  it('uses the short name after the title', () => {
    expect(shortName('MAC (Miracle Alien Cookies)')).toBe('MAC')
    expect(shortName('Sour Diesel')).toBe('Sour Diesel')
  })
  it('says whether a terpene was studied in people, alone or in a mixture', () => {
    const by = (id: string) => testedInPeople(terpenes.find((terpene) => terpene.id === id)!)
    expect([by('limonene'), by('camphene'), by('humulene')]).toEqual(['itself', 'mixture', 'none'])
  })
  it('never tells visitors what we did or did not see in a source', () => {
    for (const { notes } of strains) {
      for (const sentence of distinctCaveats(caveats(notes))) expect(sentence).not.toMatch(/\bseen\b|could not see|could read/)
    }
  })
  it('marks every result that was never checked at the source, and every single sample', () => {
    for (const strain of strains) {
      const weak = evidenceOf(strain).filter((note) => note.weak).map(({ text }) => text)
      const status = strain.terpeneProfile?.verification ?? strain.dominantSources?.[0]?.verification
      expect(weak.includes(UNCHECKED), strain.id).toBe(status === 'search-snippet')
      if (strain.terpeneProfile?.n === 1) expect(weak.some((text) => text.startsWith('1 ')), strain.id).toBe(true)
    }
  })
  it('lists the same strains as the galaxy when there is no score', () => {
    const { strains: placed } = buildGalaxy(strains, terpenes)
    for (const { id, near } of placed) {
      const strain = strains.find((entry) => entry.id === id)!
      if (near.some(({ score }) => score !== null)) continue
      const own = sharedTop(strain, strains)
      expect(own.map((entry) => [entry.strain.id, entry.label]), id).toEqual(
        near.slice(0, own.length).map(({ index, label }) => [placed[index]!.id, label]),
      )
    }
  })
  it('gives every warning once', () => {
    const kept = distinctCaveats([
      'This is a share of the detected signal, not an amount in the flower.',
      'One flower sample was tested five times.',
      'Ocimene here means the cis form.',
      'Values are shares of the total signal, not amounts. One flower per strain name, tested five times.',
      'Chemistry only, not effects.',
    ])
    expect(kept).toHaveLength(3)
  })
  it('never shows a THC figure without saying how much was tested', () => {
    for (const { cannabinoids } of strains) {
      if (!cannabinoids) continue
      expect(testedText(cannabinoids)).toMatch(/tested|not stated/)
      if (cannabinoids.n === 1) expect(potencyNotes(cannabinoids)[0]).toMatch(/one flower/)
    }
    expect(
      potencyOf({
        thc: { min: 15.71, max: 17.86, unit: '% by weight' },
        cbd: { min: null, max: 0.04, unit: '% by weight' },
        sources: [],
      }).map(({ amount }) => amount),
    ).toEqual(['15.7 to 17.9%', 'up to 0.04%'])
  })
  it('names the nickname a search found', () => {
    expect(matchedNickname({ name: 'Sour Diesel', aliases: ['Sour D'] }, 'sour d')).toBeNull()
    expect(matchedNickname({ name: 'Granddaddy Purple', aliases: ['GDP'] }, 'gdp')).toBe('GDP')
  })
})

describe('petals', () => {
  const box = { x: 100, y: -200, width: 300, height: 50 }
  it('fills a bar exactly as far as the amount goes', () => {
    for (const count of [1, 2, 3, 7, 40, 131]) {
      const tips = Array.from({ length: count }, (_, index) => {
        const { position, scale } = barPose(index, count, box, createPose())
        return position.x + scale.y
      })
      expect(Math.max(...tips)).toBeCloseTo(box.x + box.width)
      expect(Math.max(...tips)).toBeLessThanOrEqual(box.x + box.width + 1e-6)
    }
  })
  it('covers as much of the joint bloom as two strains overlap', () => {
    const measured = strains.filter((strain) => strain.terpeneProfile).slice(0, 12)
    for (const a of measured)
      for (const b of measured) {
        const { pairs, columns } = buildComparison([a.id, b.id])
        const pair = pairs[0]
        if (!pair || pair.result.score === null) continue
        const [left, right] = columns.map(({ weights }) => buildTerpeneCells(weights!.weights))
        const joint = joinBlooms(pair.parts, [left!, right!])
        expect(Math.abs(joint.cells.length / CELLS - pair.result.score)).toBeLessThan(0.05)
        expect(joint.ways[0]).toHaveLength(left!.length)
      }
  })
})
