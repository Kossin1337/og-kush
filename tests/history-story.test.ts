import { describe, expect, it } from 'vitest'
import { checkOf } from '@/components/history/check'
import { createConductor, landing, NAMED, SCREENS } from '@/components/history/globe/conductor'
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

describe('the conductor', () => {
  const names = SCENES.flatMap((scene, i) => (scene.kind === 'cross' ? [i] : []))
  /** Seconds for which the name of each crossing stands still and can be read. Scrolls from top to end, in windows per second. */
  const play = (speed: (time: number) => number, seconds: number, frame = 1 / 60) => {
    const conductor = createConductor()
    const read = new Map<number, number>()
    let at = 0
    for (let time = 0; time < seconds; time += frame) {
      at = Math.min(SCREENS + 0.4, at + speed(time) * frame)
      const { scene, position, clocks } = conductor.step(at, frame)
      if (clocks[scene]! >= NAMED && Math.abs(position - scene) < 0.05) read.set(scene, (read.get(scene) ?? 0) + frame)
      if (at >= SCREENS + 0.4) break
    }
    return names.map((i) => Math.round((read.get(i) ?? 0) * 10) / 10)
  }

  it('gives every child time to have its name read, at any steady pace of reading', () => {
    for (const speed of [0.1, 0.2, 0.3, 0.45]) for (const seconds of play(() => speed, 200)) expect(seconds, `${speed} windows a second`).toBeGreaterThanOrEqual(1)
    for (const speed of [0.6, 0.8]) for (const seconds of play(() => speed, 200)) expect(seconds, `${speed} windows a second`).toBeGreaterThanOrEqual(0.5)
    for (const speed of [1.2, 1.6, 1.9]) for (const seconds of play(() => speed, 200)) expect(seconds, `${speed} windows a second`).toBeGreaterThanOrEqual(0.3)
    // The same with a wheel that moves in notches, and on a slow device.
    for (const seconds of play((time) => (time % 0.1 < 1 / 61 ? 8 : 0), 200)) expect(seconds).toBeGreaterThanOrEqual(0.3)
    for (const seconds of play((time) => (time % 0.3 < 0.1 ? 1.1 : 0), 200, 1 / 20)) expect(seconds).toBeGreaterThanOrEqual(1)
  })

  it('plays the finale to its end, also for those who hurry', () => {
    for (const speed of [0.6, 0.8, 1.2]) expect(play(() => speed, 60).at(-1), `${speed} windows a second`).toBeGreaterThanOrEqual(0.6)
  })

  it('goes straight to a scene that was asked for', () => {
    const conductor = createConductor()
    conductor.step(0, 0.016)
    conductor.aim(9)
    expect(conductor.step(0.1, 0.016).scene).toBe(9)
  })

  it('stays on the planet whatever the clock and the page say', () => {
    const conductor = createConductor()
    conductor.step(0, 0)
    for (const [at, passed] of [[SCREENS, -0.03], [SCREENS * 9, 5], [-4, -0.1], [landing(7), 0.2], [0, 0], [SCREENS, 0.2]] as const) {
      const { position, scene } = conductor.step(at, passed)
      expect(position).toBeGreaterThanOrEqual(0)
      expect(position).toBeLessThanOrEqual(SCENES.length - 1)
      expect(SCENES[scene]).toBeDefined()
    }
  })
})
