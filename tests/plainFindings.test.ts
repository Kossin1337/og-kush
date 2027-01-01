import { describe, expect, it } from 'vitest'
import { papers } from '@/lib/data'
import { parseFinding } from '@/lib/paperFilters'

/** Words and signs that stop a reader without a lab. */
const TECHNICAL =
  /\bKi\b|[nµ]M\b|receptor|agonist|CB[12]|TRP|mg\/kg|\bppm\b|\bCI\b|Hedges|affinity|chemotype|terpenoid|synthase|hydroperoxid|methacrolein|slow-wave|PRISMA|p = |percentage point|genetic|secretory|stalkless/
const digits = (text: string) => text.replace(/(\d),(\d)/g, '$1$2').match(/\d+(?:\.\d+)?/g) ?? []

describe('plain findings', () => {
  it('exist for every paper, so a list never opens with a lab report', () => {
    expect(papers.filter(({ plain }) => !plain).map(({ id }) => id)).toEqual([])
  })
  it('are plain and short', () => {
    const wrong = papers.filter(({ plain }) => plain && (TECHNICAL.test(plain.replace('the receptor that THC acts on', '').replaceAll('cannabinoid receptor', '')) || plain.length > 200))
    expect(wrong.map(({ id, plain }) => `${id}: ${plain}`)).toEqual([])
  })
  it('add no number of their own', () => {
    const wrong = papers.flatMap(({ id, finding, limitations, title, plain = '' }) => {
      const have = new Set(digits(`${title} ${finding} ${limitations}`))
      return digits(plain).filter((number) => !have.has(number)).map((number) => `${id}: ${number}`)
    })
    expect(wrong).toEqual([])
  })
  it('do not promise a benefit the verdict does not carry', () => {
    const wrong = papers.filter(({ finding, plain }) => plain && parseFinding(finding).tags.includes('null') && !/\b(no|not|nothing|hardly|untouched)\b/i.test(plain))
    expect(wrong.map(({ id }) => id)).toEqual([])
  })
})
