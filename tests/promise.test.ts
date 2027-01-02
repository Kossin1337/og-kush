import { describe, expect, it } from 'vitest'
import { GET } from '@/app/search-index.json/route'
import { papers } from '@/lib/data'
import { toLibraryEntry } from '@/lib/paperFilters'
import { questionsFor } from '@/lib/paperQuestions'
import { namesIn, readSearch } from '@/lib/paperSearch'
import { admission, papersIn, searchSite, type SearchEntry } from '@/lib/siteSearch'

const index = (await (await GET()).json()) as SearchEntry[]
const library = papers.map(toLibraryEntry)
const names = namesIn(library)
const questions = questionsFor(papers)

/** In their own words: patients, curious people, tests by critics. */
const ASKED = [
  'my back hurts', 'will weed help my back hurt less', 'my knee hurts', 'feeling sick after smoking', 'how long does weed stay in urine',
  'asthma attack', 'broken leg', 'my head is spinning', 'itchy skin', 'stomach cramps', 'hot flushes', 'tinnitus', 'restless legs', 'hiccups',
  'bad breath after smoking', 'red eyes', 'sweating at night', 'snoring', 'kidney stones', 'period pain', 'hair loss', 'lung damage from vaping',
  'can limonene cure asthma', 'rats and pinene', 'smoking and surgery', 'blood clots', 'liver enzymes', 'skin rash', 'weed and tiredness next morning',
  'why am i so hungry', 'dry mouth', 'dizzy', 'russo', 'linalool mice', 'does it help with cramps', 'sore throat', 'i feel weird', 'crohns', 'burning mouth', 'my mum has ms', 'my head is spinning', 'autistic son', 'hernia surgery', 'next morning tiredness',
]

describe('what the search promises', () => {
  it.each(ASKED)('is what the library then shows: %s', (query) => {
    const hits = searchSite(index, query)
    if (admission(query, hits)) return
    const { count, words } = papersIn(hits, query)
    if (count === 0) return
    const { matches } = readSearch(words, questions, names)
    expect(library.filter(matches).length).toBeGreaterThanOrEqual(count)
  })
  it('quotes only words that were found', () => {
    for (const query of ASKED) {
      const { count, words } = papersIn(searchSite(index, query), query)
      if (count > 0 && words !== 'multiple sclerosis') expect(query.toLowerCase()).toContain(words.split(' ')[0])
    }
  })
  it('knows MS from the lab method', () => {
    const review = papers.find(({ id }) => id === 'filippini-2022-cochrane-ms')!
    expect(searchSite(index, 'my mum has MS').map(({ title }) => title)).toSatisfy((titles: string[]) => titles.length > 3 && titles.every((title) => /multiple sclerosis/i.test(title)))
    expect(papersIn(searchSite(index, 'my mum has MS'), 'my mum has MS')).toMatchObject({ words: 'multiple sclerosis' })
    expect(library.filter(readSearch('ms', questions, names).matches).map(({ id }) => id)).toContain(review.id)
    expect(searchSite(index, 'GC-MS').length).toBeGreaterThan(0)
  })
  it('takes "hurts" and "sick" for what they mean', () => {
    expect(searchSite(index, 'my back hurts')[0]?.href).toBe('/research/about/pain')
    expect(searchSite(index, 'feeling sick after smoking')[0]?.href).toBe('/research/about/nausea')
  })
  it('says that it has no answer on how long cannabis can be found', () => {
    for (const query of ['how long does weed stay in urine', 'how long does thc stay in my system', 'will i fail a drug test', 'thc in blood how long does it stay in blood']) {
      expect(admission(query, searchSite(index, query))?.text, query).toMatch(/drug tests/)
    }
  })
})
