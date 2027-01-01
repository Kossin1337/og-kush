import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { lawPlaces } from '@/lib/lawData'
import { placeShape } from '@/lib/lawShapes'
import { findPlaces, isState, legalSince, MEDICAL, prisonTime, slimPlace, STATUS } from '@/lib/laws'

const json = (name: string) => JSON.parse(readFileSync(`public/laws/${name}.json`, 'utf8'))
const [outline, world, states, names, small] = ['outline', 'world', 'states', 'names', 'small'].map(json)
const named = (place: (typeof lawPlaces)[number]) => `${place.id} ${place.name}`

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: string, b: string) => {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y) as [number, number]
  return (light + 0.05) / (dark + 0.05)
}

describe('cannabis laws', () => {
  it('covers the world and every US state once', () => {
    expect(new Set(lawPlaces.map(({ id }) => id)).size).toBe(lawPlaces.length)
    expect(lawPlaces.filter(({ id }) => isState(id))).toHaveLength(51)
    expect(lawPlaces.length - 51).toBeGreaterThan(210)
  })

  it('says something about every place, with sources', () => {
    for (const place of lawPlaces) {
      expect(STATUS[place.status], named(place)).toBeDefined()
      expect(MEDICAL[place.medical], named(place)).toBeDefined()
      expect(place.summary.length, named(place)).toBeGreaterThan(20)
      expect(place.summary.length, named(place)).toBeLessThanOrEqual(220)
      expect(place.sources.length, named(place)).toBeGreaterThan(0)
      const { sources: _, ...words } = place
      expect(JSON.stringify(words), named(place)).not.toMatch(/[—–·→]/)
      for (const { url } of [...place.sources, ...(place.official ? [place.official] : [])]) expect(() => new URL(url), named(place)).not.toThrow()
    }
  })

  it('keeps status and penalty in step', () => {
    for (const place of lawPlaces) {
      if (place.status === 'legal') expect(place.limit, named(place)).toBeTruthy()
      if (['legal', 'decriminalised'].includes(place.status)) expect(place.jailMonths ?? 0, named(place)).toBe(0)
      if (place.status === 'severe') expect(place.deathPenalty, named(place)).toBe(true)
      else expect(place.deathPenalty, named(place)).not.toBe(true)
      // No prison is not the same as no penalty.
      if (place.status === 'severe' && place.jailMonths === 0) expect(place.jail, named(place)).toMatch(/lash/)
    }
  })

  it('never tells anyone that it is safe or how to avoid the police', () => {
    for (const place of lawPlaces) {
      const { sources: _, ...words } = place
      expect(JSON.stringify(words), named(place)).not.toMatch(/\b(safe to|don't worry|get away with|avoid (being caught|arrest|police))\b/i)
    }
  })

  it('has a shape or a dot for every place', () => {
    for (const { id, name } of lawPlaces) expect((isState(id) ? states : outline).boxes[id], name).toHaveLength(4)
    // A few atolls and one city have no outline that is good enough, and stay a dot.
    expect(lawPlaces.filter(({ id }) => !(isState(id) ? states : world).paths[id] && !small.paths[id]).map(({ id }) => id)).toEqual(['tv', 'va'])
    // One shape turned inside out would paint the sea.
    for (const [id, [x0, y0, x1, y1]] of Object.entries(outline.boxes as Record<string, [number, number, number, number]>)) expect((x1 - x0) * (y1 - y0), id).toBeLessThan(120_000)
  })

  it('shows the law of today in the picture for visitors without scripts', () => {
    const picture = readFileSync('public/laws/world.svg', 'utf8')
    for (const { id, status, name } of lawPlaces) {
      // The United States are drawn as their states, which have laws of their own.
      if (isState(id) || id === 'us' || !outline.paths[id]) continue
      expect(picture.includes(`<path fill="${STATUS[status].color}" d="${outline.paths[id]}"/>`), `${name}: run scripts/laws/borders.mjs`).toBe(true)
    }
    expect(existsSync('public/laws/world.svg')).toBe(true)
  })

  it('finds places by other names and languages', () => {
    const slim = lawPlaces.map(slimPlace)
    const first = (query: string) => findPlaces(slim, query, names)[0]?.id
    expect(first('germany')).toBe('de')
    expect(first('Deutschland')).toBe('de')
    expect(first('Niemcy')).toBe('de')
    expect(first('usa')).toBe('us')
    expect(first('uk')).toBe('gb')
    expect(first('tex')).toBe('us-tx')
    expect(first('dubai')).toBe('ae')
    expect(findPlaces(slim, 'georgia').map(({ id }) => id)).toEqual(['ge', 'us-ga'])
    expect(findPlaces(slim, 'xyzzy', names)).toEqual([])
  })

  it('writes prison times in words', () => {
    expect([0, 0.5, 1, 6, 12, 18, 36, 999].map(prisonTime)).toEqual(['no prison', '15 days', '1 month', '6 months', '1 year', '18 months', '3 years', 'for life'])
  })

  it('has a year for every place that is legal', () => {
    const counted = legalSince(lawPlaces).flatMap(({ places }) => places).length
    expect(counted).toBe(lawPlaces.filter(({ status }) => status === 'legal').length)
  })

  it('has readable words on every colour', () => {
    for (const look of [...Object.values(STATUS), ...Object.values(MEDICAL)]) expect(contrast(look.color, look.ink), look.label).toBeGreaterThan(4.5)
  })

  it('still counts six legal countries in the headline', () => {
    expect(lawPlaces.filter(({ id, status }) => !isState(id) && status === 'legal')).toHaveLength(6)
  })
})

describe('the picture of a country', () => {
  const ratio = (id: string) => {
    const [, , width, height] = placeShape(id)!.viewBox.split(' ').map(Number)
    return width! / height!
  }
  it('shows the islands that belong to it, and not what lies an ocean away', () => {
    // Indonesia is far wider than tall, which Sumatra alone is not. France with French Guiana would be far taller than wide.
    expect(ratio('id')).toBeGreaterThan(1.8)
    expect(ratio('my')).toBeGreaterThan(1.8)
    expect(ratio('fr')).toBeGreaterThan(0.8)
    expect(ratio('fr')).toBeLessThan(1.3)
    expect(ratio('us-hi')).toBeGreaterThan(1)
  })
})
