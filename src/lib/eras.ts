import type { Confidence, Source } from './types'

/** Free-text dates ("1992-1996", "by 2016", "late 1970s") turned into year ranges. Years BCE are negative. */
export interface EraSpan {
  /** null means the source gives no start: "by 2016" only says it existed by then. */
  from: number | null
  /** null means the source gives no end: "after 2004". */
  to: number | null
}

export interface TimelineEvent {
  id: string
  era: string
  year: number | null
  /** The date as the source gives it. `year` is only for ordering. */
  yearLabel: string
  title: string
  text: string
  place: { name: string; lat: number | null; lon: number | null } | null
  strainIds: string[]
  confidence: Confidence
  sources: Source[]
}

export interface TimelineEra {
  id: string
  name: string
  events: TimelineEvent[]
}

const DATE =
  /(?:\b(early|mid|late)[\s-]+(?:(?:to|-)[\s-]*(?:early|mid|late)[\s-]+)?(?:the\s+)?)?(?:\b(\d{1,2})(?:st|nd|rd|th)[\s-]+(century|centuries|millennium)|\b(\d{1,3}(?:,\d{3})+|\d{3,5})(s)?)(?:\s*(BCE|BC)\b)?/gi

/** The part of a decade or century that "early", "mid" and "late" point at. */
const portion = (start: number, length: number, part: string | undefined): [number, number] => {
  const third = Math.round(length / 3)
  if (part === 'early') return [start, start + third]
  if (part === 'mid') return [start + third + 1, start + 2 * third]
  if (part === 'late') return [start + 2 * third + 1, start + length - 1]
  return [start, start + length - 1]
}

export function parseEra(text: string | null | undefined): EraSpan | null {
  if (!text) return null
  const plain = text.replace(/[\u2010-\u2015]/g, '-')
  // Notes in brackets are only read when nothing outside them is a date.
  const outside = plain.replace(/\([^)]*\)/g, ' ')
  const main = /\d{3}|\d(?:st|nd|rd|th)\s+(?:cent|mill)/i.test(outside) ? outside : plain
  // "1992-96" means 1992-1996.
  const expanded = main.replace(/\b(\d{2})(\d{2})-(\d{2})(s?)(?!\d)/g, '$1$2-$1$3$4')

  const spans: [number, number][] = []
  const matches = [...expanded.matchAll(DATE)]
  const lastIsBce = matches.at(-1)?.[6] !== undefined
  for (const [, part, ordinal, unit, digits, plural, bce] of matches) {
    const era = part?.toLowerCase()
    // "500-300 BCE": the marker belongs to both numbers.
    const before = bce !== undefined || (lastIsBce && matches.length > 1)
    if (ordinal && unit) {
      const length = /mill/i.test(unit) ? 1000 : 100
      const start = (Number(ordinal) - 1) * length
      const [a, b] = portion(before ? -start - length : start, length, era)
      spans.push([a, b])
    } else if (digits) {
      const year = Number(digits.replace(/,/g, ''))
      if (before) spans.push([-year, -year])
      else if (year > 2100) continue
      else if (plural) spans.push(portion(year, year % 100 === 0 && year < 1900 ? 100 : 10, era))
      else spans.push([year, year])
    }
  }
  if (spans.length === 0) return null
  const from = Math.min(...spans.map(([a]) => a))
  const to = Math.max(...spans.map(([, b]) => b))
  if (spans.length === 1) {
    if (/\b(by|before|until|pre)\b/i.test(expanded)) return { from: null, to }
    if (/\b(after|since|from|post)\b/i.test(expanded)) return { from, to: null }
  }
  return { from, to }
}

export const slug = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** Groups events by era, in the order the eras first appear in the data. */
export function groupEras(events: TimelineEvent[]): TimelineEra[] {
  const eras = new Map<string, TimelineEra>()
  for (const event of events) {
    const era = eras.get(event.era) ?? { id: `era-${slug(event.era)}`, name: event.era, events: [] }
    era.events.push(event)
    eras.set(event.era, era)
  }
  return [...eras.values()]
}

/** First year of each era; an era without any year has none. */
const startYear = (era: TimelineEra) => {
  const years = era.events.flatMap(({ year }) => year ?? [])
  return years.length ? Math.min(...years) : null
}

/**
 * Which eras each strain belongs to: every era that names it, plus every era its dates overlap.
 * An era runs until the next one starts. Open dates ("by 2016") count only for the year they give.
 * Strains with neither are left out, so they show as undated.
 */
export function erasByStrain(nodes: { id: string; era: string | null }[], eras: TimelineEra[]): Map<string, string[]> {
  const starts = eras.map(startYear)
  const result = new Map<string, string[]>()
  for (const node of nodes) {
    const span = parseEra(node.era)
    const from = span?.from ?? span?.to ?? null
    const to = span?.to ?? from
    const found = eras.filter((era, i) => {
      if (era.events.some(({ strainIds }) => strainIds.includes(node.id))) return true
      const start = starts[i] ?? null
      if (from === null || to === null || start === null) return false
      const next = starts.slice(i + 1).find((year) => year !== null) ?? Infinity
      return start <= to && from < next
    })
    if (found.length) result.set(node.id, found.map(({ id }) => id))
  }
  return result
}
