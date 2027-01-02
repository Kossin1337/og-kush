import { describe, expect, it } from 'vitest'
import { mixStrains, pours } from '@/components/mix/data'
import { reducer, start } from '@/components/mix/game'
import { layerAt } from '@/components/mix/mixBud'
import { closestTo, isEmpty, matchText, mixOf, mixScore, POURS, readMix, sharesOfMix, testedForAll, writeMix } from '@/lib/mix'
import { strains } from '@/lib/data'
import { similarity } from '@/lib/similarity'

const og = mixStrains.find(({ id }) => id === 'og-kush')!
const play = reducer(mixStrains)
const begin = () => start(mixOf(og), 420, og.id)

describe('the mixer', () => {
  it('offers only strains that match their own mix', () => {
    expect(mixStrains.length).toBeGreaterThan(50)
    for (const strain of mixStrains) {
      const own = mixScore(mixOf(strain), strain)
      expect(own, strain.name).toBeGreaterThan(0.98)
      expect(closestTo(mixOf(strain), mixStrains)[0]!.score, strain.name).toBeGreaterThanOrEqual(own!)
      expect(strain.study, strain.name).not.toBeNull()
    }
  })

  it('scores a poured strain as the comparison page does, when nothing was left out', () => {
    const full = mixStrains.filter(({ data }) => data.readings.every(({ id }) => (POURS as readonly string[]).includes(id)) && data.readings.length + data.trace.length + data.absent.length >= POURS.length)
    const [a, b] = [full[0]!, full[1]!]
    const real = similarity(strains.find(({ id }) => id === a.id)!, strains.find(({ id }) => id === b.id)!)
    expect(mixScore(mixOf(a), b)).toBeCloseTo(real.score!, 1)
  })

  it('has no match for an empty bud or for terpenes that were not tested', () => {
    const none = POURS.map(() => 0)
    expect(isEmpty(none)).toBe(true)
    expect(closestTo(none, mixStrains)).toEqual([])
    const untested = mixStrains.find(({ data }) => ![...data.readings.map(({ id }) => id), ...data.trace, ...data.absent].includes('ocimene'))!
    expect(mixScore(POURS.map((id) => (id === 'ocimene' ? 100 : 0)), untested)).toBeNull()
  })

  it('shows the same percentages as the strain pages', () => {
    for (const { id, data, ...rest } of mixStrains) {
      if (!data.readings.every((reading) => (POURS as readonly string[]).includes(reading.id))) continue
      const shares = sharesOfMix(mixOf({ id, data, ...rest }))
      for (const reading of data.readings) expect(Math.abs(shares[(POURS as readonly string[]).indexOf(reading.id)]! - reading.share), `${id} ${reading.id}`).toBeLessThan(0.001)
    }
  })

  it('keeps 100% for a full match', () => {
    expect([1, 0.996, 0.994, 0.5].map(matchText)).toEqual(['100%', '100%', '99%', '50%'])
  })

  it('reads back the links it writes and refuses broken ones', () => {
    const mix = mixOf(og)
    const query = (text: string) => Object.fromEntries(new URLSearchParams(text))
    expect(readMix(query(writeMix(mix, 420)))).toEqual({ mix, seed: 420, from: null })
    expect(readMix(query(writeMix(mix, 77))).seed).toBe(77)
    for (const broken of ['mix=1-2-3', 'mix=101-0-0-0-0-0-0-0-0-0', 'mix=a-0-0-0-0-0-0-0-0-0', 'mix=-1-0-0-0-0-0-0-0-0', '']) expect(readMix(query(broken)).mix, broken).toBeNull()
    for (const bud of ['0', '-4', '1.5', 'x', '999999']) expect(readMix({ bud }).seed).toBe(420)
  })

  // Old links would change their meaning.
  it('never reorders the terpenes of a link', () => {
    expect(POURS.join()).toBe('myrcene,limonene,beta-caryophyllene,humulene,linalool,alpha-pinene,beta-pinene,terpinolene,ocimene,bisabolol')
    expect(pours.map(({ id }) => id)).toEqual([...POURS])
  })

  it('gives every layer its share of the bud', () => {
    const shares = sharesOfMix(mixOf(og))
    const layers = shares.flatMap((share) => (share > 0 ? [{ color: '#000000', share }] : []))
    const counts = layers.map(() => 0)
    for (let i = 0; i < 5000; i++) counts[layerAt(layers, (i + 0.5) / 5000)]!++
    counts.forEach((count, i) => expect(count / 5000).toBeCloseTo(layers[i]!.share, 3))
    expect(layerAt([], 0.5)).toBe(-1)
  })
})

describe('a mystery', () => {
  it('counts moves, ends at the match and then stops counting', () => {
    let state = play(begin(), { do: 'mystery', id: 'jack-herer' })
    const goal = mixOf(mixStrains.find(({ id }) => id === 'jack-herer')!)
    expect(state.mystery).toEqual({ id: 'jack-herer', moves: 0, end: null })
    let used = 0
    for (const [index, level] of goal.entries()) {
      if (state.mystery?.end) break
      state = play(play(state, { do: 'pour', index, level }), { do: 'settle' })
      used++
    }
    expect(state.mystery).toEqual({ id: 'jack-herer', moves: used, end: 'solved' })
    expect(state.solved).toBe(1)
    expect(play(state, { do: 'settle' })).toBe(state)
  })

  it('has enough fair strains to ask about, and each can be solved from the start', () => {
    const fair = mixStrains.filter(testedForAll)
    expect(fair.length).toBeGreaterThan(20)
    for (const strain of fair) expect(mixScore(play(begin(), { do: 'mystery', id: strain.id }).mix, strain), strain.name).not.toBeNull()
  })

  it('gives the free mix back afterwards', () => {
    const before = begin()
    const played = play(play(play(before, { do: 'mystery', id: 'gelato' }), { do: 'tell' }), { do: 'mystery', id: 'jack-herer' })
    expect(play(played, { do: 'free' })).toMatchObject({ mix: before.mix, picked: 'og-kush', mystery: null, solved: 0 })
  })
})
