/** Strains picked for the comparison. Kept for the visit, so they are still there after looking at a page and going back. */
const KEY = 'compare-picks'
export const MAX_PICKS = 3
const NONE: string[] = []

let picks: string[] | null = null
const listeners = new Set<() => void>()

const read = (): string[] => {
  if (picks) return picks
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? '[]')
    picks = Array.isArray(stored) ? stored.filter((id) => typeof id === 'string').slice(0, MAX_PICKS) : NONE
  } catch {
    picks = NONE
  }
  return picks
}

export const pickStore = {
  subscribe: (listener: () => void) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  read,
  /** Nothing is picked while the server writes the page. */
  readOnServer: () => NONE,
  write: (next: string[]) => {
    picks = next
    try {
      sessionStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      // Storage can be switched off. The picks then last as long as the page.
    }
    listeners.forEach((listener) => listener())
  },
}
