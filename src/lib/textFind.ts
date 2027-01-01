/** For the field on the text page: what is typed and what is looked through, made alike. */
const alike = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

export const findable = (...parts: (string | null | undefined)[]) => alike(parts.filter(Boolean).join(' '))

/** What is typed is how this entry begins. */
export const begins = (query: string, text: string) => text.startsWith(alike(query))

/** Every word that was typed has to begin a word of the text. */
export function finds(query: string, text: string): boolean {
  const padded = ` ${text}`
  return alike(query)
    .split(' ')
    .every((word) => padded.includes(` ${word}`))
}

/**
 * The entries a query leads to: by name, place and date first. Only when none of these match, those that mention it
 * anywhere in their text.
 */
export function findEntries<Entry extends { short: string; whole: () => string }>(query: string, entries: Entry[]): { found: Entry[]; inText: boolean } {
  const named = entries.filter(({ short }) => finds(query, short))
  return named.length > 0 ? { found: named, inText: false } : { found: entries.filter(({ whole }) => finds(query, findable(whole()))), inText: true }
}
