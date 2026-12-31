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

/** Matches names and aliases, ignoring case, spaces and punctuation. Names starting with the query come first, then the shortest. */
export function searchStrains<T extends SearchableStrain>(strains: T[], query: string): T[] {
  const needle = normalise(query)
  if (!needle) return strains
  const rank = (strain: T) => (normalise(strain.name).startsWith(needle) ? 0 : 1)
  return strains
    .filter(({ name, aliases }) => [name, ...aliases].some((label) => normalise(label).includes(needle)))
    .sort((a, b) => rank(a) - rank(b) || a.name.length - b.name.length || a.name.localeCompare(b.name))
}
