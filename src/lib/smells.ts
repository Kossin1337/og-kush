/** Smells in everyday words, for the site search and the list of strains alike. Free of data, so any page can load it. */

const plain = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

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

/** Smells that sources write down under one name or another, so that whoever looks for one may miss the other. */
const SAME_GROUP: string[][] = [
  ['orange', 'tangerine', 'mandarin'],
  ['citrus', 'lemon'],
  ['diesel', 'fuel', 'gassy'],
  ['berry', 'strawberry'],
  ['spicy', 'peppery'],
  ['woody', 'sandalwood'],
  ['tropical', 'pineapple', 'mango'],
  ['skunky', 'pungent'],
  ['nutty', 'chestnut'],
  ['sweet', 'candy'],
]

/** The closely related smells that an answer for these words leaves out. */
export const closeSmells = (words: string[]): string[] =>
  [...new Set(SAME_GROUP.filter((group) => group.some((word) => words.includes(word))).flat())].filter((word) => !words.includes(word))

const SMELLING = /\b(smell\w*|aromas?|aromatic|scent\w*|stinks?|tast(e|es|ing)|flavou?r\w*|odou?rs?|reek\w*)\b/
/** "Smells like blueberry" asks for the smell, "smell of Blueberry" may well mean the strain. */
const LIKE = /\b(smell|scent|stink|tast|flavou?r|reek)\w* (\w+ )?(like|similar to)\b/

/** One group for every smell a text names: "petrol or pine" gives diesel, fuel and gassy, then pine. Nothing for "no citrus". */
export function smellGroups(query: string): string[][] {
  const text = plain(query)
  if (/\b(no|not|without|never)\b/.test(text)) return []
  return SMELLS.filter(([asks]) => asks.test(text)).map(([, smells]) => smells)
}

/** The smells a text names, in the words our strains are described with. */
export const smellsNamed = (query: string): string[] => [...new Set(smellGroups(query).flat())]

/** Whether the smell is what it is about, and not a strain of that name. */
export const comparesSmell = (query: string): boolean => LIKE.test(plain(query))

/** Whether someone asks about smell at all, and so means "pine" as a smell. */
export const asksForSmell = (query: string): boolean => SMELLING.test(plain(query))

/** The question without the words that only say it is about a smell: "strong smell of roses" leaves "roses". */
export const withoutSmellTalk = (words: string[]): string[] => {
  const left = words.filter((word) => !SMELLING.test(word) && !/^(like|strong|strongly|similar|really|very|bit|little|something)$/.test(word))
  return left.length > 0 ? left : words
}

export const smellHref = (smell: string) => `/strains?aroma=${encodeURIComponent(smell)}`
