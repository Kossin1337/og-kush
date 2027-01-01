import { normaliseText } from './paperFilters'
import type { SearchEntry, SearchHit } from './siteSearch'

/**
 * Understands what a question is about before anything is matched word by word: the strains and terpenes it names, the
 * medical topic, the guide that answers it. Patterns run on text from `normaliseText`.
 */

/** How people ask about each topic page. The first match leads. */
const TOPICS: [slug: string, asks: RegExp][] = [
  ['pregnancy', /\b(pregnan\w*|breast ?fe?e?d\w*|breast milk|bab(y|ies)|birth\w*|unborn|f(o)?et(us|al)|morning sickness)\b/],
  ['driving', /\b(driv(e|es|er|ers|ing)|drove|cars?|traffic|crash\w*|behind the wheel)\b/],
  [
    'other-medicines',
    /\b(antidepress\w*|ssris?|prozac|sertraline|blood thinners?|warfarin|statins?|paracetamol|acetaminophen|ibuprofen|valium|benzo\w*|medicines?|medications?|meds|pills|prescri\w*|interact\w*|mix(ing)?|painkillers?)\b/,
  ],
  ['heart', /\b(hearts?|cardi\w*|cardiovascular|strokes?|blood pressure|palpitations?|chest pains?)\b/],
  ['psychosis', /\b(psycho(sis|ses|tic)|schizo\w*|hallucinat\w*|delusion\w*)\b/],
  ['dependence', /\b(addict\w*|dependen\w*|withdraw\w*|quit(ting)?|hooked|tolerance|use disorder|stop (using|smoking))\b/],
  ['teenagers', /\b(teen\w*|adolescen\w*|young|youth|kids?|child(ren)?|under 18|growing brain)\b/],
  ['epilepsy', /\b(epilep\w*|seizures?|dravet|convuls\w*)\b/],
  ['cancer', /\b(cancers?|tumou?rs?|leuka?emia|glioblastoma|lymphoma|melanoma)\b/],
  ['nausea', /\b(nause\w*|vomit\w*|throw(ing)? up|chemo\w*|motion sick\w*)\b/],
  ['depression', /\b(depress\w*|low mood|sad(ness)?)\b/],
  ['anxiety', /\b(anxi\w*|panic|stress(ed)?|nervous\w*|paranoi\w*|ptsd|worr(y|ied|ies)|calm( down)?)\b/],
  ['memory', /\b(memor\w*|forget\w*|concentrat\w*|iq|cognit\w*|think straight)\b/],
  ['inflammation', /\b(inflam\w*|swelling|swollen)\b/],
  ['pain', /\b(pains?|painful|painkillers?|aches?|aching|migraines?|(head|back)aches?|arthrit\w*|neuropath\w*|fibromyalg\w*)\b/],
  ['sleep', /\b(sleep\w*|asleep|insomnia\w*|nightmares?|dreaming|bedtime)\b/],
]

const GUIDES: [slug: string, asks: RegExp][] = [
  ['indica-versus-sativa', /\b(indicas?|sativas?)\b/],
  ['entourage-effect', /\b(entourage|terpenes? (change|and thc|work with)|terpenes? (make|get) you high)\b/],
  ['read-a-terpene-profile', /\b(read (a|the|my) (label|jar|lab report|terpene profile)|terpene (profile|percent\w*)|lab (report|test|result)s?)\b/],
  ['what-are-terpenes', /\b(what (is|are|does|do) (a |the )?terpenes?|terpenes (explained|mean|for beginners)|why does (weed|cannabis) smell)\b/],
  ['how-solid-is-a-study', /\b((trust|believe) (a|the|this) (study|headline|paper)|good study|how solid)\b/],
  ['safety-signals', /\b(safe(ty)?|side effects?|dangers?|dangerous|harm(s|ful)?|risks?|risky|bad for (you|me)|toxic)\b/],
]

const PARENTS = /\b(parents?|lineage|genetics?|family|offspring|cross(ed|es)?|descend\w*|ancest\w*|bred|breeder|made from|children of)\b/
const ORIGIN = /\b(come from|comes from|came from|from where|origins?|originate\w*|born|began|begin|invented|history)\b/

/** Everyday words for the smells on our strains. One word can stand for several: petrol is described as diesel, fuel and gassy. */
export const SMELLS: [asks: RegExp, smells: string[]][] = [
  [/\b(petrol|gasoline|gas station)\b/, ['diesel', 'fuel', 'gassy']],
  [/\bdiesel\w*\b/, ['diesel']],
  [/\bfuel\w*\b/, ['fuel']],
  [/\b(gas|gassy)\b/, ['gassy', 'diesel', 'fuel']],
  [/\boranges?\b/, ['orange', 'mandarin', 'tangerine']],
  [/\bmandarins?\b/, ['mandarin']],
  [/\btangerines?\b/, ['tangerine']],
  [/\blemon(s|y)?\b/, ['lemon']],
  [/\b(citrus\w*|limes?|limey|grapefruits?)\b/, ['citrus']],
  [/\b(pines?|piney|forests?|christmas trees?|fir trees?|spruce)\b/, ['pine']],
  [/\bpepper(s|y)?\b/, ['peppery', 'spicy']],
  [/\bspic(e|es|ed|y)\b/, ['spicy']],
  [/\b(flowers|flowery|floral)\b/, ['floral']],
  [/\b(mint|minty|peppermint|menthol)\b/, ['mint']],
  [/\b(coffee|espresso)\b/, ['coffee']],
  [/\b(choc\w*|cocoa|cacao)\b/, ['chocolate']],
  [/\bvanilla\b/, ['vanilla']],
  [/\b(toffee|caramel)\b/, ['toffee']],
  [/\b(candy|candies|sweets|bubble ?gum)\b/, ['candy', 'sweet']],
  [/\b(sweet|sugar\w*)\b/, ['sweet']],
  [/\bcream\w*\b/, ['creamy']],
  [/\bchees[ey]\w*\b/, ['cheese']],
  [/\bskunk\w*\b/, ['skunky']],
  [/\b(pungent|stinky|stinking)\b/, ['pungent', 'skunky']],
  [/\bstrawberr\w*\b/, ['strawberry', 'berry']],
  [/\b(berry|berries|blueberr\w*|raspberr\w*|blackberr\w*)\b/, ['berry']],
  [/\bgrapes?\b/, ['grape']],
  [/\bcherr(y|ies)\b/, ['cherry']],
  [/\bmango(s|es)?\b/, ['mango']],
  [/\bpineapples?\b/, ['pineapple']],
  [/\btropical\b/, ['tropical']],
  [/\bfruit\w*\b/, ['fruity']],
  [/\b(earth\w*|soil|dirt)\b/, ['earthy']],
  [/\bwood(s|y)?\b/, ['woody']],
  [/\bsandalwood\b/, ['sandalwood']],
  [/\bherb(s|al)?\b/, ['herbal']],
  [/\bmusk\w*\b/, ['musky']],
  [/\bhash\w*\b/, ['hashy']],
  [/\bsour\b/, ['sour']],
  [/\bnut(s|ty)\b/, ['nutty']],
  [/\bchestnuts?\b/, ['chestnut']],
]

const SMELLING = /\b(smell\w*|aromas?|aromatic|scent\w*|stinks?|tast(e|es|ing)|flavou?r\w*|odou?rs?|reek\w*)\b/
/** "Smells like blueberry" asks for the smell, "smell of Blueberry" may well mean the strain. */
const SMELLS_LIKE = /\b(smell|scent|stink|tast|flavou?r|reek)\w* (\w+ )?(like|similar to)\b/

/** The smells a text names, in the words our strains are described with. */
export function smellsNamed(query: string): string[] {
  const text = normaliseText(query)
  return [...new Set(SMELLS.flatMap(([asks, smells]) => (asks.test(text) ? smells : [])))]
}

/** Whether someone asks about smell at all, and so means "pine" as a smell. */
export const asksForSmell = (query: string): boolean => SMELLING.test(normaliseText(query))

/** The question without the words that only say it is about a smell: "strong smell of roses" leaves "roses". */
export const withoutSmellTalk = (words: string[]): string[] => {
  const left = words.filter((word) => !SMELLING.test(word) && !/^(like|strong|strongly|similar|really|very|bit|little|something)$/.test(word))
  return left.length > 0 ? left : words
}

export const smellHref = (smell: string) => `/strains?aroma=${encodeURIComponent(smell)}`

const asked = (rules: [string, RegExp][], query: string): string[] => {
  const text = normaliseText(query)
  return rules.filter(([, asks]) => asks.test(text)).map(([slug]) => slug)
}

/** The slugs of the topic pages a question is about: "can I drive after smoking" gives "driving". */
export const topicsAsked = (query: string): string[] => asked(TOPICS, query)

interface Named {
  entry: SearchEntry
  at: number
}

/** Entries whose whole name or nickname stands in the question, longest names first, so "Blue Dream" is not also "Dream". */
export function namedIn(entries: SearchEntry[], query: string): SearchEntry[] {
  let text = ` ${normaliseText(query)} `
  const labels = entries
    .flatMap((entry) =>
      [entry.title, entry.title.replace(/\s*\(.*\)/, ''), ...(entry.aliases ?? [])].map((name) => ({ entry, label: normaliseText(name) })),
    )
    .filter(({ label }) => label.length > 2)
    .sort((a, b) => b.label.length - a.label.length || Number(a.entry.kind === 'History') - Number(b.entry.kind === 'History'))
  const found: Named[] = []
  for (const { entry, label } of labels) {
    const at = text.indexOf(` ${label} `)
    if (at < 0) continue
    // The same length keeps the order in which they were named.
    text = `${text.slice(0, at + 1)}${'.'.repeat(label.length)}${text.slice(at + 1 + label.length)}`
    if (!found.some((one) => one.entry === entry)) found.push({ entry, at })
  }
  return found.sort((a, b) => a.at - b.at).map(({ entry }) => entry)
}

const idOf = ({ href }: SearchEntry) => href.replace(/^.*(\/|strain=)/, '')
const nameOf = ({ title }: SearchEntry) => title.replace(/\s*\(.*\)/, '')

/** What a question is about, best answer first. Empty when it names nothing we know. */
export function understand(entries: SearchEntry[], query: string): SearchHit[] {
  const text = normaliseText(query)
  const at = (href: string) => entries.filter((entry) => entry.href === href)
  const strains = namedIn(entries.filter(({ kind }) => kind === 'Strain' || kind === 'History'), query)
  const terpenes = namedIn(entries.filter(({ kind }) => kind === 'Terpene'), query)
  // A finding never belongs to a strain, so a medical question leads to what was studied, also when it names one.
  const topics = topicsAsked(query).flatMap((slug) => at(`/research/about/${slug}`))
  const guides = asked(GUIDES, query).flatMap((slug) => at(`/learn/${slug}`))
  const page = (title: string, href: string): SearchHit => ({ kind: 'Page', title, href, keywords: '' })

  const [first] = strains
  const pair = strains.filter(({ kind }) => kind === 'Strain').slice(0, 3)
  const compared =
    pair.length > 1
      ? [page(`Compare ${pair.map(nameOf).join(' and ')}`, `/compare?${pair.map((strain, index) => `${'abc'[index]}=${idOf(strain)}`).join('&')}`)]
      : []
  const family = first && PARENTS.test(text) ? [page(`The family of ${nameOf(first)}`, `/history/family?strain=${idOf(first)}`)] : []
  const origin = first && ORIGIN.test(text) ? [page(`Where ${nameOf(first)} began`, `/history/map?strain=${idOf(first)}`)] : []

  const smells = asksForSmell(query) ? smellsNamed(query).flatMap((smell) => at(smellHref(smell))) : []
  const [smellsFirst, smellsAfter] = SMELLS_LIKE.test(text) ? [smells, []] : [[], smells]

  const hits: SearchHit[] = [...topics, ...smellsFirst, ...compared, ...family, ...strains, ...smellsAfter, ...origin, ...terpenes, ...guides]
  return hits.filter(({ href }, index) => hits.findIndex((hit) => hit.href === href) === index)
}
