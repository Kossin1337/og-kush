import { describe, expect, it } from 'vitest'
import { GET } from '@/app/search-index.json/route'
import { topicsAsked } from '@/lib/questions'
import { closeSmells, SMELLS, smellsNamed } from '@/lib/smells'
import { searchStrains } from '@/lib/search'
import { searchSite, type SearchEntry } from '@/lib/siteSearch'
import { strains } from '@/lib/data'
import { TOPIC_PAGES } from '@/lib/topicPages'

const entries = (await GET().json()) as SearchEntry[]
const first = (query: string) => searchSite(entries, query)[0]?.href

describe('questions', () => {
  it.each([
    // Strains, also inside a sentence
    ['where does OG Kush come from', '/strains/og-kush#origin'],
    ['where is white widow from', '/strains/white-widow#origin'],
    ['what is in OG Kush and where does it come from', '/strains/og-kush'],
    ['og kush parents', '/history/family?strain=og-kush'],
    ['what is Sour Diesel crossed with?', '/history/family?strain=sour-diesel'],
    ['is blue dream indica or sativa', '/strains/blue-dream'],
    ['blue dream vs sour diesel', '/compare?a=blue-dream&b=sour-diesel'],
    ['compare two strains: Gelato, Jack Herer', '/compare?a=gelato&b=jack-herer'],
    ['og kush', '/strains/og-kush'],
    ['sour d', '/strains/sour-diesel'],
    // Medical questions
    ['does weed help sleep', '/research/about/sleep'],
    ['can I drive after smoking', '/research/about/driving'],
    ['can I mix weed with antidepressants', '/research/about/other-medicines'],
    ['is weed safe in pregnancy', '/research/about/pregnancy'],
    ['does weed cause psychosis', '/research/about/psychosis'],
    ['is weed addictive', '/research/about/dependence'],
    ['weed and alcohol', '/research/about/alcohol'],
    ['does weed help glaucoma', '/research/about/glaucoma'],
    ['can weed cause dementia', '/research/about/dementia'],
    ['does weed lower testosterone', '/research/about/fertility'],
    ['weed before surgery', '/research/about/surgery'],
    ['do I have to tell the anesthetist about weed', '/research/about/surgery'],
    ['weed and sperm', '/research/about/fertility'],
    ['driving after beer and weed', '/research/about/alcohol'],
    ['does weed cause cancer', '/research/about/cancer'],
    ['weed for period pain', '/research/about/periods'],
    ['is delta 8 safe', '/research/about/new-cannabinoids'],
    ['what is hhc', '/research/about/new-cannabinoids'],
    ['does cbn help sleep', '/research/about/cbn-cbg'],
    ['cbg for anxiety', '/research/about/cbn-cbg'],
    ['is weed bad for your kidneys', '/research/about/kidneys'],
    ['cannabis and covid', '/research/about/infections'],
    ['weak immune system and weed', '/research/about/infections'],
    ['what does weed do to your brain', '/research/about/brain'],
    ['tolerance break', '/research/about/tolerance'],
    ['can my dog eat weed', '/research/about/pets'],
    ['cbd for cats', '/research/about/pets'],
    ['greening out', '/research/about/too-much'],
    ['how much thc is too much', '/research/about/too-much'],
    ['weed and bipolar', '/research/about/bipolar'],
    ['is weed bad for your liver', '/research/about/liver'],
    ['does weed rot your teeth', '/research/about/mouth'],
    ['weed before the gym', '/research/about/exercise'],
    ['cbd for athletes', '/research/about/exercise'],
    ['spliffs with tobacco', '/research/about/tobacco'],
    ['can weed help me quit cigarettes', '/research/about/tobacco'],
    ['is weed safe for seniors', '/research/about/older-people'],
    ['does cbd help endometriosis', '/research/about/periods'],
    ['weed and menopause', '/research/about/periods'],
    ['does weed help adhd', '/research/about/adhd'],
    ['weed for parkinsons', '/research/about/movement'],
    ['tourettes and weed', '/research/about/movement'],
    ['can weed replace opioids', '/research/about/opioids'],
    ['cbd cream for eczema', '/research/about/skin'],
    ['is vaping weed safer than smoking', '/research/about/vaping'],
    ['moldy weed', '/research/about/vaping'],
    ['weed and diabetes', '/research/about/diabetes'],
    ['does weed make you lose weight', '/research/about/diabetes'],
    ['can i take oxycodone with weed', '/research/about/other-medicines'],
    ['Will OG Kush help my anxiety?', '/research/about/anxiety'],
    // Smells, as people talk about them
    ['weed that smells like oranges', '/strains?aroma=orange'],
    ['strong smell of petrol', '/strains?aroma=diesel'],
    ['smell of pine', '/strains?aroma=pine'],
    ['smells like lemon', '/strains?aroma=lemon'],
    ['something that tastes like blueberry', '/strains?aroma=berry'],
    ['strain with a citrusy aroma', '/strains?aroma=citrus'],
    ['petrol', '/strains?aroma=diesel'],
    ['citrusy weed', '/strains?aroma=citrus'],
    ['what does blue dream smell like', '/strains/blue-dream'],
    ['weed that smells like roses', '/terpenes/geraniol'],
    // Guides and terpenes
    ['what is a terpene', '/learn/what-are-terpenes'],
    ['indica or sativa', '/learn/indica-versus-sativa'],
    ['is weed safe', '/learn/safety-signals'],
    ['what does myrcene smell like', '/terpenes/myrcene'],
    ['limonene', '/terpenes/limonene'],
  ])('%s', (query, href) => {
    expect(first(query)).toBe(href)
  })

  it('offers the strain and its origin when asked where it is from', () => {
    const found = searchSite(entries, 'where does OG Kush come from').slice(0, 2)
    expect(found.map(({ href }) => href)).toEqual(['/strains/og-kush#origin', '/strains/og-kush'])
  })
  it('finds nothing rather than something unrelated', () => {
    expect(searchSite(entries, 'qwertz')).toEqual([])
  })
  it('finds every strain by its own name, and every topic page by its name', () => {
    for (const { id, name } of strains) expect(searchStrains(strains, name)[0]?.id, name).toBe(id)
    for (const { slug, name } of TOPIC_PAGES) expect(topicsAsked(`weed and ${name}`), name).toContain(slug)
  })
  it('does not offer pineapple to someone who asked for pine', () => {
    const smells = searchSite(entries, 'smells like pine').filter(({ href }) => href.includes('aroma='))
    expect(smells.map(({ href }) => href)).toEqual(['/strains?aroma=pine'])
  })
  it('only leads to smells that strains are described with, and knows every one of them', () => {
    const described = new Set(strains.flatMap(({ aromas = [] }) => aromas))
    for (const smell of SMELLS.flatMap(([, smells]) => smells)) expect(described.has(smell), smell).toBe(true)
    for (const smell of described) expect(smellsNamed(smell), smell).toContain(smell)
  })
  it('offers the smells next door, and only ones that strains are described with', () => {
    const described = new Set(strains.flatMap(({ aromas = [] }) => aromas))
    expect(closeSmells(['orange'])).toEqual(['tangerine', 'mandarin'])
    expect(closeSmells(['tangerine'])).toContain('orange')
    expect(closeSmells(smellsNamed('something that smells like oranges'))).toEqual([])
    expect(closeSmells(['pine'])).toEqual([])
    expect(closeSmells([])).toEqual([])
    for (const smell of described) for (const other of closeSmells([smell])) expect(described.has(other), other).toBe(true)
  })
  it('does not take ordinary words for a topic', () => {
    for (const query of ['og kush', 'citrus', 'best tasting strain', 'caryophyllene oxide']) expect(topicsAsked(query), query).toEqual([])
  })
})
