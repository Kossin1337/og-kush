import { describe, expect, it } from 'vitest'
import { labStrains } from '@/components/yours/data'
import {
  cleanName,
  NAME_LENGTH,
  EMPTY_JAR,
  inUnit,
  type Jar,
  JAR_TERPENES,
  nearest,
  profileOf,
  readJar,
  sharesOf,
  toAmount,
  totalTooSmall,
  unlistedOf,
  writeJar,
} from '@/components/yours/jar'
import { readLabel } from '@/components/yours/label'
import { LABEL_STUDIES } from '@/components/yours/labels'
import { jarCells, UNLISTED } from '@/components/yours/profile'
import { papers, strains } from '@/lib/data'
import { similarity } from '@/lib/similarity'

const jar = (amounts: Record<string, number>, rest: Partial<Jar> = {}): Jar => ({ ...EMPTY_JAR, ...rest, amounts })

describe('the address of a jar', () => {
  it('comes back as it was written', () => {
    const mine = jar({ myrcene: 5.2, limonene: 3.15, ocimene: 0 }, { name: 'Aunt May’s #4', unit: 'mgg' })
    expect(readJar(Object.fromEntries(new URLSearchParams(writeJar(mine))))).toEqual(mine)
    expect(writeJar(EMPTY_JAR)).toBe('')
  })

  it('leaves out everything that is not an amount', () => {
    const { amounts, unit } = readJar({
      myrcene: '1e9',
      limonene: '-3',
      linalool: 'NaN',
      humulene: '101',
      guaiol: '<b>1</b>',
      ocimene: '0.12345',
      thc: '20',
      unit: 'kg',
      borneol: ['0.2', '9'],
    })
    expect(amounts).toEqual({ ocimene: 0.123, borneol: 0.2 })
    expect(unit).toBe('percent')
  })

  it('keeps names short and plain', () => {
    expect(cleanName('<script>alert(1)</script>')).toBe('script alert(1) /script ')
    expect(cleanName('a\u202Eb\u0000c\u200Bd\ne')).toBe('a b c d e')
    expect([...cleanName('x'.repeat(200))]).toHaveLength(NAME_LENGTH)
    const long = 'Grandma Wilhelmina special reserve from the garden behind the old mill'
    // A pasted name ends with a whole word, and a typed one stops at the last letter that fits.
    expect(cleanName(long)).toBe('Grandma Wilhelmina special reserve from the')
    expect(cleanName(long.slice(0, NAME_LENGTH + 1))).toBe(long.slice(0, NAME_LENGTH))
    expect(cleanName('Café Оранж №')).toBe('Café Оранж ')
  })

  it('reads numbers as people type them', () => {
    expect(toAmount('0,52', 'percent')).toBe(0.52)
    expect(toAmount('.5', 'percent')).toBe(0.5)
    expect(toAmount('101', 'percent')).toBeNull()
    expect(toAmount('101', 'mgg')).toBe(101)
    expect(toAmount('', 'percent')).toBeNull()
  })

  it('changes unit without changing the shares', () => {
    const mine = jar({ myrcene: 0.52, limonene: 0.26 })
    expect(inUnit(mine, 'mgg').amounts).toEqual({ myrcene: 5.2, limonene: 2.6 })
    expect(inUnit(inUnit(mine, 'mgg'), 'percent')).toEqual(mine)
  })
})

describe('reading a label', () => {
  it('understands a list', () => {
    expect(readLabel('Myrcene 0.52%, Limonene 0.31%')).toEqual({
      unit: 'percent',
      amounts: { myrcene: 0.52, limonene: 0.31 },
      total: null,
      unknown: [],
      unsure: [],
    })
    expect(readLabel('β-Myrcene: 5,2 mg/g\nD-Limonene: 3,1 mg/g\nα-Pinene: 1 mg/g')).toMatchObject({
      unit: 'mgg',
      amounts: { myrcene: 5.2, limonene: 3.1, 'alpha-pinene': 1 },
    })
    expect(readLabel('0.9% Caryophyllene 0.4% Humulene 0.2% a-Bisabolol').amounts).toEqual({
      'beta-caryophyllene': 0.9,
      humulene: 0.4,
      bisabolol: 0.2,
    })
  })

  it('knows that not found is not the same as not listed', () => {
    const { amounts } = readLabel('Linalool ND\nOcimene <0.01\nGuaiol <LOQ\nMyrcene 0.4')
    expect(amounts).toEqual({ linalool: 0, ocimene: 0, guaiol: 0, myrcene: 0.4 })
  })

  it('does not give a terpene the number of a substance we do not know', () => {
    expect(readLabel('Ocimene <LOQ, Fooene 0.2%, Myrcene 0.5%')).toMatchObject({
      amounts: { ocimene: 0, myrcene: 0.5 },
      unknown: ['fooene'],
    })
    expect(readLabel('Linalool 0.1 Fooene 0.3% Myrcene 0.5%').amounts).toEqual({ linalool: 0.1, myrcene: 0.5 })
    expect(readLabel('Myrcene <LOQ not detected\nLimonene 0.2 percent').amounts).toEqual({ myrcene: 0, limonene: 0.2 })
  })

  it('tells results from detection limits by the heading of the table', () => {
    const rows = 'β-Myrcene  0.003  0.01  0.512\nLimonene 0.003 0.01 0.31\nLinalool 0.003 0.01 ND'
    const amounts = { myrcene: 0.512, limonene: 0.31, linalool: 0 }
    expect(readLabel(`Analyte  LOD  LOQ  Result (%)\n${rows}`)).toMatchObject({ amounts, unsure: [] })
    expect(readLabel('Analyte Result % LOQ %\nMyrcene 0.512 0.01\nLimonene 0.31 0.01')).toMatchObject({
      amounts: { myrcene: 0.512, limonene: 0.31 },
      unsure: [],
    })
    expect(readLabel('Analyte LOQ Result % Result mg/g\nMyrcene 0.02 0.52 5.2').amounts).toEqual({ myrcene: 0.52 })
  })

  it('reads both columns of a report as one amount', () => {
    expect(readLabel('Analyte % mg/g\nMyrcene 0.523 5.23\nLimonene 0.210 2.10')).toMatchObject({
      unit: 'percent',
      amounts: { myrcene: 0.523, limonene: 0.21 },
      unsure: [],
    })
  })

  it('reads parts per million with thousands', () => {
    expect(readLabel('Myrcene 5,200 ppm\nLimonene 800 ppm')).toMatchObject({
      unit: 'percent',
      amounts: { myrcene: 0.52, limonene: 0.08 },
    })
  })

  it('adds up forms of one terpene and keeps names with numbers apart', () => {
    expect(
      readLabel('cis-Ocimene 0.1%\ntrans-Ocimene 0.05%\n1,8-Cineole 0.02%\nSelina-3,7(11)-diene 0.03%').amounts,
    ).toEqual({
      ocimene: 0.15,
      eucalyptol: 0.02,
      'selina-3-7-11-diene': 0.03,
    })
  })

  it('reads the total of the label', () => {
    expect(readLabel('Total Terpenes: 2.31%, Myrcene 0.82%, Limonene 0.41%')).toMatchObject({
      unit: 'percent',
      amounts: { myrcene: 0.82, limonene: 0.41 },
      total: 2.31,
      unknown: [],
    })
    expect(readLabel('Myrcene 8.2 mg/g\nLimonene 4.1 mg/g\nTotal identified terpenes 23.1 mg/g')).toMatchObject({
      unit: 'mgg',
      total: 23.1,
    })
    expect(readLabel('2.31% total terpenes, Myrcene 0.82%, Limonene 0.41%').total).toBe(2.31)
    expect(readLabel('Myrcene 0.82%\nLimonene 0.41%\nTotal 1.95%').total).toBe(1.95)
    // Other sums of a report.
    expect(readLabel('Total THC 24%\nTotal cannabinoids 27%\nMyrcene 0.82%').total).toBeNull()
    expect(readLabel('Total 27%\nMyrcene 0.82%').total).toBeNull()
  })

  it('says what it does not know and where it guessed', () => {
    const read = readLabel('THC 24%\nTotal terpenes 2.1%\nFenchol 0.04%\nCaryophyllene oxide 0.02%\nMyrcene 0.52%')
    expect(read.amounts).toEqual({ myrcene: 0.52 })
    expect(read.unknown.sort()).toEqual(['caryophyllene oxide', 'fenchol'])
    expect(readLabel('Myrcene 0.02 0.05 0.4').unsure).toEqual(['myrcene'])
    expect(readLabel('Terpene results - Myrcene 7.4 mg/g Farnesol 0.3 mg/g a-Pinene <LOQ').unknown).toEqual([
      'farnesol',
    ])
    expect(readLabel('hello')).toEqual({ unit: null, amounts: {}, total: null, unknown: [], unsure: [] })
  })

  it('survives long nonsense quickly', () => {
    const start = performance.now()
    readLabel('a-'.repeat(50_000))
    readLabel('beta - '.repeat(20_000))
    readLabel('1,'.repeat(50_000))
    expect(performance.now() - start).toBeLessThan(500)
  })
})

describe('the nearest strains', () => {
  it('scores a jar like the strain it was copied from', () => {
    const own = labStrains.find(({ id }) => id === 'og-kush')!
    const copy = jar({ ...own.percent, ...Object.fromEntries(own.zero.map((id) => [id, 0])) })
    const [first, ...others] = nearest(copy, labStrains)
    expect(first!.strain.id).toBe('og-kush')
    expect(first!.score).toBeCloseTo(1)
    const original = strains.find(({ id }) => id === 'og-kush')!
    for (const { strain, score, common } of others) {
      expect(score, strain.id).toBeCloseTo(
        similarity(
          original,
          strains.find(({ id }) => id === strain.id)!,
        ).score!,
      )
      expect(common.reduce((sum, { part }) => sum + part, 0)).toBeCloseTo(score)
    }
  })

  it('compares nothing on too little', () => {
    expect(nearest(EMPTY_JAR, labStrains)).toEqual([])
    expect(nearest(jar({ myrcene: 1, limonene: 1 }), labStrains)).toEqual([])
  })

  it('uses only amounts measured in flower', () => {
    expect(labStrains.length).toBeGreaterThan(40)
    for (const { percent } of labStrains) {
      const total = Object.values(percent).reduce((sum, value) => sum + value, 0)
      expect(total).toBeGreaterThan(0)
      expect(total).toBeLessThan(10)
      expect(Object.keys(percent).every((id) => JAR_TERPENES.includes(id))).toBe(true)
    }
  })

  it('works out shares', () => {
    expect(sharesOf(jar({ limonene: 1, myrcene: 3, guaiol: 0 }))).toEqual([
      { id: 'myrcene', share: 0.75 },
      { id: 'limonene', share: 0.25 },
    ])
  })
})

it('no strain has the address of this page', () => {
  expect(strains.some(({ id }) => id === 'yours')).toBe(false)
})

it('draws only figures that the papers about labels state', () => {
  for (const { id, figure } of LABEL_STUDIES) expect(papers.find((paper) => paper.id === id)!.finding).toContain(figure)
})

describe('the part that is not listed', () => {
  const jar = readJar({ total: '2.31', myrcene: '0.82', limonene: '0.41' })
  it('makes shares of the total and keeps the rest apart', () => {
    expect(unlistedOf(jar)).toBe(1.08)
    expect(profileOf(jar).map(({ id, share }) => [id, Math.round(share * 100)])).toEqual([
      ['myrcene', 35],
      ['limonene', 18],
      [UNLISTED, 47],
    ])
    expect(readJar(Object.fromEntries(new URLSearchParams(writeJar(jar))))).toEqual(jar)
    expect(unlistedOf(inUnit(jar, 'mgg'))).toBe(10.8)
  })
  it('leaves rounding and impossible totals out', () => {
    expect(unlistedOf({ ...jar, total: 1.24 })).toBe(0)
    expect(unlistedOf({ ...jar, total: 1 })).toBe(0)
    expect(totalTooSmall({ ...jar, total: 1 })).toBe(true)
    expect(readJar({ total: '0', myrcene: '1' }).total).toBeNull()
  })
  it('puts bare petals last and keeps every other petal where its share puts it', () => {
    const cells = jarCells(profileOf(jar))
    expect(cells).toHaveLength(260)
    expect(cells[0]!.id).toBe('myrcene')
    const bare = cells.filter(({ id }) => id === UNLISTED)
    expect(bare.length / 260).toBeCloseTo(0.4675, 1)
    expect(cells.slice(-bare.length)).toEqual(bare)
    expect(bare[0]!.length).toBeLessThan(cells[0]!.length)
  })
  it('does not change the overlap', () => {
    const query = { myrcene: '0.5', limonene: '0.3', 'beta-caryophyllene': '0.3', linalool: '0.1', humulene: '0.1' }
    const scores = (total?: string) => nearest(readJar({ ...query, total }), labStrains).map(({ score }) => score)
    expect(scores('2.5')).toEqual(scores())
    expect(scores().length).toBeGreaterThan(5)
  })
})
