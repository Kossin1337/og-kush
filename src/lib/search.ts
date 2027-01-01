export interface SearchableStrain {
  id: string
  name: string
  aliases: string[]
}

export const normalise = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z0-9]+/g, '')

/** Lower case, without accents, with one space between words. */
const spaced = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

const words = (text: string) => text.split(/[\s/()-]+/).map(normalise).filter(Boolean)

/** Counts letters to change, add, drop or swap with a neighbour to turn one word into the other. */
export function editDistance(a: string, b: string): number {
  let before: number[] = []
  let last = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    for (let j = 1; j <= b.length; j++) {
      const at = (line: number[], k: number) => line[k] ?? Infinity
      const swapped = a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? at(before, j - 2) + 1 : Infinity
      const changed = at(last, j - 1) + (a[i - 1] === b[j - 1] ? 0 : 1)
      row.push(Math.min(at(last, j) + 1, at(row, j - 1) + 1, changed, swapped))
    }
    before = last
    last = row
  }
  return last[b.length] ?? 0
}

/** Whether every word of the query is a word of the text, allowing one slip in short words and two in long ones. */
export function soundsLike(query: string, text: string): boolean {
  const known = [...words(text), normalise(text)]
  const asked = words(query)
  const near = (word: string) => {
    const slips = word.length < 4 ? 0 : word.length < 7 ? 1 : 2
    return known.some((k) => Math.abs(k.length - word.length) <= slips && editDistance(word, k) <= slips)
  }
  return asked.length > 0 && (asked.every(near) || near(asked.join('')))
}

/** Matches names and aliases, ignoring case, spaces and punctuation. Names starting with the query come first, then the shortest. Spelling slips only count when nothing matches as typed. */
export function searchStrains<T extends SearchableStrain>(strains: T[], query: string): T[] {
  const needle = normalise(query)
  if (!needle) return strains
  const rank = (strain: T) => (normalise(strain.name).startsWith(needle) ? 0 : 1)
  const labelled = (test: (label: string) => boolean) => strains.filter(({ name, aliases }) => [name, ...aliases].some(test))
  const exact = labelled((label) => normalise(label).includes(needle))
  // In a question such as "og kush parents" the name is only a part of what was typed.
  const padded = ` ${spaced(query)} `
  const inside = (label: string) => spaced(label).length > 2 && padded.includes(` ${spaced(label)} `)
  const named = exact.length > 0 ? exact : labelled(inside)
  if (exact.length === 0 && named.length > 0) {
    const longest = (strain: T) => Math.max(...[strain.name, ...strain.aliases].filter(inside).map((label) => label.length))
    return named.sort((a, b) => longest(b) - longest(a))
  }
  return (exact.length > 0 ? exact : labelled((label) => soundsLike(query, label)))
    .sort((a, b) => rank(a) - rank(b) || a.name.length - b.name.length || a.name.localeCompare(b.name))
}
