import { editDistance, normalise } from './search'

/** An address, its title and other names it goes by. */
export type NamedPage = [href: string, title: string, ...aliases: string[]]

const SHOWN = 3

/**
 * The pages whose names come closest to the last part of a wrong address. Names of the same part of the site go first,
 * and nothing is offered that is not close: three unrelated names help nobody.
 */
export function closestPages(pages: NamedPage[], path: string): { href: string; title: string }[] {
  const parts = path.split('/').filter(Boolean)
  const asked = normalise(decode(parts.at(-1) ?? ''))
  if (asked.length < 3) return []
  const section = `/${parts.slice(0, -1).join('/')}/`
  const scored = pages.flatMap(([href, title, ...aliases]) => {
    const known = [href.split(/[/=]/).at(-1)!, title, ...aliases].map(normalise).filter(Boolean)
    const score = Math.min(...known.map((name) => distance(asked, name)))
    return score <= 0.34 ? [{ href, title, score: score + (parts.length > 1 && !href.startsWith(section) ? 0.15 : 0) }] : []
  })
  const best = Math.min(...scored.map(({ score }) => score))
  return scored
    .filter(({ score }) => score <= best + 0.2)
    .sort((a, b) => a.score - b.score || a.title.length - b.title.length)
    .slice(0, SHOWN)
    .map(({ href, title }) => ({ href, title }))
}

function decode(text: string) {
  try {
    return decodeURIComponent(text)
  } catch {
    return text
  }
}

/** 0 for the same name, 1 for nothing in common. A name inside the other counts as close: "haze-auto", "girl-scout". */
function distance(asked: string, name: string): number {
  const slips = editDistance(asked, name) / Math.max(asked.length, name.length)
  const [short, long] = asked.length < name.length ? [asked, name] : [name, asked]
  return short.length > 3 && long.includes(short) ? Math.min(slips, 0.12 + 0.2 * (1 - short.length / long.length)) : slips
}
