/** Groups the aroma words in data/terpenes.json, so a reader can filter by the kind of smell. */
const FAMILIES = {
  citrus: ['citrus', 'orange', 'lemon', 'lime', 'grapefruit', 'mandarin', 'tangerine', 'bergamot'],
  floral: ['floral', 'flowery', 'lavender', 'rose', 'jasmine', 'lilac', 'geranium', 'neroli', 'lily', 'violet'],
  'pine and wood': ['pine', 'turpentine', 'woody', 'wood', 'cedar', 'fir', 'resin', 'resinous', 'balsamic', 'sandalwood', 'oak', 'cypress'],
  spice: ['spicy', 'clove', 'pepper', 'peppery', 'black pepper', 'cinnamon', 'nutmeg', 'cumin', 'anise', 'cardamom'],
  'earth and herb': ['earthy', 'musky', 'hoppy', 'hops', 'herbal', 'green', 'grassy', 'fresh', 'tea', 'thyme', 'basil', 'balsam', 'mossy', 'hay'],
  cooling: ['mint', 'minty', 'menthol', 'camphor', 'camphoraceous', 'eucalyptus', 'cooling', 'medicinal'],
  'sweet and fruit': ['sweet', 'fruity', 'apple', 'mango', 'berry', 'tropical', 'pear', 'peach', 'honey', 'caramel', 'vanilla'],
} as const

export type AromaFamily = keyof typeof FAMILIES | 'other'

export const AROMA_FAMILIES = [...Object.keys(FAMILIES), 'other'] as AromaFamily[]

export function familyOf(word: string): AromaFamily {
  const key = word.trim().toLowerCase()
  const match = Object.entries(FAMILIES).find(([, words]) => (words as readonly string[]).includes(key))
  return (match?.[0] as AromaFamily | undefined) ?? 'other'
}

export const familiesOf = (aroma: string[]): AromaFamily[] => {
  const found = new Set(aroma.map(familyOf))
  return AROMA_FAMILIES.filter((family) => found.has(family))
}
