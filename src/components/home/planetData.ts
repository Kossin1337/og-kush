import { parseEra } from '@/lib/eras'
import { shortName } from '@/lib/genealogy'
import type { Lineage } from '@/lib/types'

export interface Planted {
  id: string
  lon: number
  lat: number
  /** The chapter in which it appears. */
  chapter: number
  /** Has a bloom to stand on the stem. The others are a bare seed. */
  bloom: boolean
}

export interface Chapter {
  title: string
  /** Names on the count so far, this chapter included. */
  total: number
  added: number
  /** The best connected names of the chapter: the ones with most links in the family tree. */
  names: string[]
}

export interface PlanetData {
  chapters: Chapter[]
  planted: Planted[]
  /** Parent to offspring, as positions in `planted`. */
  crossings: [number, number][]
}

/** The first year a source gives. "By 2016" only says 2016, so that is the year it counts from. */
const firstYear = (era: string | null) => {
  const span = parseEra(era)
  return span?.from ?? span?.to ?? null
}

/** Last year of each dated chapter. */
const DECADES: [string, number][] = [
  ['The 1960s and 70s', 1979],
  ['The 80s and 90s', 1999],
  ['The 2000s', 2009],
  ['Since 2010', Infinity],
]

export function planetData({ nodes, edges }: Lineage, blooms: ReadonlySet<string>): PlanetData {
  const links = (id: string) => edges.filter(({ parent, child }) => parent === id || child === id).length
  const chapterOf = ({ kind, era }: Lineage['nodes'][number]) => {
    if (kind === 'landrace') return 0
    const year = firstYear(era)
    return year === null ? DECADES.length + 1 : 1 + DECADES.findIndex(([, last]) => year <= last)
  }
  const chapterById = new Map(nodes.map((node) => [node.id, chapterOf(node)]))

  let total = 0
  const chapters = ['Old local varieties', ...DECADES.map(([title]) => title), 'No date known'].map((title, index) => {
    const members = nodes.filter(({ id }) => chapterById.get(id) === index)
    total += members.length
    return {
      title,
      total,
      added: members.length,
      names: members
        .toSorted((a, b) => links(b.id) - links(a.id) || a.name.localeCompare(b.name, 'en'))
        .slice(0, 4)
        .map(({ name }) => shortName(name)),
    }
  })

  const planted = nodes.flatMap(({ id, origin }): Planted[] =>
    origin?.lat == null || origin.lon == null
      ? []
      : [{ id, lon: Math.round(origin.lon * 10) / 10, lat: Math.round(origin.lat * 10) / 10, chapter: chapterById.get(id)!, bloom: blooms.has(id) }],
  )
  const at = new Map(planted.map(({ id }, index) => [id, index]))
  const crossings = edges.flatMap(({ parent, child }): [number, number][] => {
    const [a, b] = [at.get(parent), at.get(child)]
    if (a === undefined || b === undefined) return []
    const far = Math.hypot(planted[a]!.lon - planted[b]!.lon, planted[a]!.lat - planted[b]!.lat) > 8
    return far ? [[a, b]] : []
  })
  return { chapters, planted, crossings }
}
