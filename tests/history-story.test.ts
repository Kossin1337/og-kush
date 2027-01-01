import { describe, expect, it } from 'vitest'
import { checkOf } from '@/components/history/check'
import { dwell, labelSpot, meetOf, mixView } from '@/components/history/globe/layout'
import { ERA_START, ERA_YEARS, REGION, SCENES } from '@/components/history/story'
import { groupEras, type TimelineEvent } from '@/lib/eras'
import { plainName, shortName, splitStory } from '@/lib/genealogy'
import lineage from '../data/lineage.json'
import timelineJson from '../data/timeline.json'

const timeline = timelineJson as unknown as TimelineEvent[]
const eras = groupEras(timeline)

const size = { width: 1440, height: 900 }
const phone = { width: 390, height: 664 }
const words = { x: 20, y: 80, width: 350, height: 300 }

describe('history story', () => {
  const told = SCENES.flatMap((scene) => (scene.kind === 'era' ? [scene] : []))
  const crossed = SCENES.flatMap((scene) => (scene.kind === 'cross' ? [scene] : []))

  it('tells every era in order, each with its own title scene before its crossings', () => {
    expect(told.map(({ era }) => era)).toEqual(eras.map(({ id }) => id))
    expect(Object.keys(ERA_YEARS).sort()).toEqual(eras.map(({ id }) => id).sort())
    expect(Object.keys(ERA_START).sort()).toEqual(eras.map(({ id }) => id).sort())
    for (const { era, child } of crossed) {
      const title = SCENES.findIndex((scene) => scene.kind === 'era' && scene.era === era)
      expect(SCENES.findIndex((scene) => scene.kind === 'cross' && scene.child === child)).toBeGreaterThan(title)
    }
  })

  it('names only events of the era it is in', () => {
    for (const { era, events } of told) {
      const ids = eras.find(({ id }) => id === era)!.events.map(({ id }) => id)
      expect(events.filter((id) => !ids.includes(id))).toEqual([])
    }
    expect(told.some(({ events }) => events.includes(REGION.event))).toBe(true)
  })

  it('shows only crossings that an opened source states', () => {
    for (const { child, parents } of crossed) {
      for (const parent of parents) {
        const edge = lineage.edges.find((one) => one.parent === parent && one.child === child)
        expect(edge, `${parent} to ${child}`).toBeDefined()
        expect(checkOf(edge!.sources as Parameters<typeof checkOf>[0]), `${parent} to ${child}`).toBe('opened')
      }
    }
  })

  it('leaves out no parent that the sources agree on', () => {
    for (const { child, parents } of crossed) {
      const agreed = lineage.edges.filter((edge) => edge.child === child && edge.confidence !== 'disputed').map(({ parent }) => parent)
      expect(agreed.filter((parent) => !parents.includes(parent))).toEqual([])
    }
  })
})

describe('the planet', () => {
  it('rests on a scene and reaches the next one', () => {
    expect(dwell(3.15)).toBe(3)
    expect(dwell(3.5)).toBeCloseTo(3.5)
    expect(dwell(3.85)).toBe(4)
  })

  it('turns the short way round', () => {
    const view = { x: 0, y: 0, radius: 10, lat: 0 }
    expect(mixView({ ...view, lon: 170 }, { ...view, lon: -170 }, 0.5).lon).toBeCloseTo(180)
  })

  it('opens every crossing clear of the words on a phone, and inside every window', () => {
    for (const scene of SCENES) {
      if (scene.kind !== 'cross') continue
      const small = meetOf(scene, phone, words)!
      expect(small.y - small.size / 2).toBeGreaterThanOrEqual(words.y + words.height)
      const large = meetOf(scene, size, words)!
      expect(large.x + large.size / 2).toBeLessThan(size.width)
      expect(large.y - large.size / 2).toBeGreaterThan(0)
    }
  })

  it('puts a label beside its point, and nowhere when every side is taken', () => {
    const label = { width: 60, height: 20 }
    const at = { x: 200, y: 200 }
    expect(labelSpot(at, label, 10, [], size)).toEqual({ x: 210, y: 190, width: 60, height: 20 })
    expect(labelSpot(at, label, 10, [{ x: 205, y: 150, width: 300, height: 100 }], size)?.x).toBe(130)
    expect(labelSpot(at, label, 10, [{ x: 0, y: 0, width: 600, height: 600 }], size)).toBeNull()
  })
})

describe('words for strains', () => {
  it('replaces the editors’ "(unspecified)" in every name', () => {
    expect(shortName(plainName('Colombian (unspecified)'))).toBe('Colombian landrace')
    expect(lineage.nodes.filter(({ name }) => plainName(name).includes('unspecified'))).toEqual([])
  })

  it('splits a story at a sentence and loses nothing', () => {
    for (const { story } of lineage.nodes) {
      if (!story) continue
      const [opening, rest] = splitStory(story)
      expect([opening, rest].filter(Boolean).join(' ')).toBe(story.replace(/\s+/g, ' ').trim())
      expect(opening.length).toBeGreaterThan(0)
    }
  })
})
