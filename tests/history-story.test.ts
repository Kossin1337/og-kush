import { describe, expect, it } from 'vitest'
import { ERA_YEARS, KEY_EVENTS, REGION_EVENT } from '@/components/history/story'
import { groupEras, type TimelineEvent } from '@/lib/eras'
import { plainName, shortName, splitStory } from '@/lib/genealogy'
import { eastAsia } from '@/lib/worldMap'
import lineage from '../data/lineage.json'
import timelineJson from '../data/timeline.json'

const timeline = timelineJson as unknown as TimelineEvent[]
const eras = groupEras(timeline)

describe('history story', () => {
  it('names only events and eras that exist, so a renamed id cannot hide an event by mistake', () => {
    const ids = new Set(timeline.map(({ id }) => id))
    expect([...KEY_EVENTS].filter((id) => !ids.has(id))).toEqual([])
    expect(ids.has(REGION_EVENT.event)).toBe(true)
    expect(Object.keys(ERA_YEARS).sort()).toEqual(eras.map(({ id }) => id).sort())
  })

  it('tells at least one event of every era in full', () => {
    for (const { events } of eras) expect(events.some(({ id }) => KEY_EVENTS.has(id))).toBe(true)
  })

  it('draws East Asia as an area on the map', () => {
    const { path, box } = eastAsia()
    expect(path.startsWith('M')).toBe(true)
    expect(box.x).toBeGreaterThan(500)
    expect(box.width).toBeGreaterThan(50)
    expect(box.width).toBeLessThan(300)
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
