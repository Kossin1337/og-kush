import { SCENES } from '../story'
import { clamp, mix, span } from './layout'

/**
 * Says what the planet plays, from how far the page is scrolled and how much time has passed. Scrolling chooses the
 * scene; the clock plays it. Nothing here knows the page, so that every way of scrolling can be tested in numbers.
 */

/** How far the page scrolls within each scene, in heights of the window. The last crossing is the finale. */
const LENGTH = { opening: 0.42, era: 0.46, cross: 0.74 } as const
const FINALE = 2
const LAST = SCENES.length - 1
const lengths = SCENES.map(({ kind }, i) => (i === LAST ? FINALE : LENGTH[kind]))
const starts = lengths.map((_, i) => lengths.slice(0, i).reduce((sum, one) => sum + one, 0))
export const SCREENS = starts[LAST]! + FINALE

/** Where a link or a button to a scene lands: a little inside it, so that it holds. */
export const landing = (index: number) => (index === 0 ? 0 : starts[index]! + 0.07)
const HOLD_ON = 0.04
/** The scene at a place of the page. At the border the one that plays stays. */
export function sceneAt(at: number, now = -1) {
  if (now >= 0 && at > starts[now]! - HOLD_ON && at < starts[now]! + lengths[now]! + HOLD_ON) return now
  return Math.max(0, starts.findLastIndex((start) => start <= at))
}

/** From one scene to the next. Like a flight it runs to its end once begun, so the planet never rests half way. */
const TURN_SECONDS = 1.15
const QUICK_TURN = 0.7
/** One crossing, from the first bloom that sets out to the child with its name. */
export const CROSS_SECONDS = 4.8
/** From this part of a crossing on the child has its name. */
export const NAMED = 0.68
/** So long a name can be read before the planet goes on, also when the reader has scrolled ahead. */
const READ_SECONDS = 1
/** A reader who scrolls on gets the same crossing, only faster. */
const RUSH = 4.5
/**
 * Between these paces, in windows a second, the flights get shorter, until the blooms are already turning when the
 * planet arrives: nobody can follow a flight while racing down the page, but the child and its name can still be seen.
 */
const EXPRESS = [0.28, 0.6] as const
const EXPRESS_START = 0.55
const EXPRESS_TURN = 0.38
const EXPRESS_READ = 0.5
/** And for those who race to the end, up to two windows a second: less of everything, but still every name. */
const RACE = [0.8, 1.6] as const
const RACE_START = 0.66
const RACE_TURN = 0.2
const RACE_READ = 0.36
const CODA_SECONDS = 2.6
/** More than this in one step is not scrolling but a jump: a link, a key, the scroll bar. */
const LEAP = 1.1

export interface Stand {
  /** The scene that plays, and the one before it. */
  scene: number
  left: number
  /** Where the planet is between the scenes. */
  position: number
  /** How far the crossing of each scene has come, from 0 to 1. */
  clocks: number[]
  /** After the last crossing the planet steps back and shows everything that grew. */
  coda: number
  /** How far the reader is into the scene that plays. */
  inside: number
  busy: boolean
}

export function createConductor() {
  const clocks = SCENES.map(() => 0)
  const read = SCENES.map(() => 0)
  let [scene, left, position, coda, before, speed, rate] = [-1, -1, 0, 0, 0, 0, 1]
  let aimed: number | null = null

  const isCross = (index: number) => SCENES[index]!.kind === 'cross'

  /** The next scene to play. Forward no crossing is left before its name could be read, and few are left out. */
  const next = (wanted: number, toEnd: number, express: number, race: number) => {
    if (scene < 0 || aimed !== null || wanted <= scene) return wanted
    // Too fast for what is still to come: the finale goes first.
    if (wanted === LAST && toEnd < mix(2, 0.65, express)) return LAST
    if (isCross(scene) && read[scene]! < mix(mix(READ_SECONDS, EXPRESS_READ, express), RACE_READ, race)) return scene
    const waiting = SCENES.flatMap((_, i) => (i > scene && i < wanted && isCross(i) ? [i] : []))
    return waiting.at(-2) ?? waiting[0] ?? wanted
  }

  return {
    /** The reader asked for this scene: the planet goes straight there. */
    aim: (index: number) => {
      aimed = index
    },
    /** The reader scrolls by hand again. */
    release: () => {
      aimed = null
    },
    /** `at` is the place of the page in heights of the window, `passed` the seconds since the last step. */
    step: (at: number, passed: number, jump = false): Stand => {
      const place = clamp(0, at, SCREENS)
      const time = Math.max(0, passed)
      const moved = scene < 0 ? 0 : place - before
      before = place
      const wanted = sceneAt(place, scene)
      if (Math.abs(moved) > LEAP && aimed === null) aimed = wanted
      if (time > 0) speed += ((Math.abs(moved) > LEAP ? 0 : moved / time) - speed) * Math.min(1, time * 2.5)
      const forward = Math.max(0, speed)
      const secondsTo = (end: number) => (forward > 0.03 ? (end - place) / forward : Infinity)

      const express = aimed === null ? span(forward, ...EXPRESS) : 0
      const race = aimed === null ? span(forward, ...RACE) : 0
      const chosen = jump ? wanted : next(aimed ?? wanted, secondsTo(SCREENS), express, race)
      if (chosen !== scene) {
        left = scene
        if (scene < 0) position = chosen
        scene = chosen
      }
      if (aimed !== null && wanted === aimed) aimed = null

      const behind = aimed === null && wanted > scene
      let busy = false
      if (jump) position = scene
      else if (position !== scene) {
        const way = scene - position
        const calm = behind ? QUICK_TURN : mix(TURN_SECONDS, QUICK_TURN, span(forward, 0.1, 0.3))
        const seconds = mix(mix(calm, EXPRESS_TURN, express), RACE_TURN, race)
        position = clamp(0, position + Math.sign(way) * Math.min(Math.abs(way), (time / seconds) * Math.max(1, Math.abs(way) * 1.3)), LAST)
        busy = true
      }

      // Played so fast that the name still comes, and can be read, before the reader has scrolled past.
      const missing = (NAMED - clocks[scene]!) * CROSS_SECONDS
      const room = secondsTo(starts[scene]! + lengths[scene]!) - READ_SECONDS
      const hurry = behind ? RUSH : missing > 0 ? clamp(1, missing / Math.max(0.1, room), RUSH) : Math.min(rate, 1.5)
      rate += (hurry - rate) * Math.min(1, time * 8)
      SCENES.forEach((one, i) => {
        if (one.kind !== 'cross') return
        const away = Math.abs(position - i)
        if (away > 0.75) clocks[i] = read[i] = 0
        else if (jump) clocks[i] = Number(i === scene)
        else if (clocks[i]! > 0 || (i === scene && away < (rate > 1.5 ? 0.5 : 0.2))) {
          if (clocks[i]! < 1) busy = true
          clocks[i] = Math.max(clocks[i]!, mix(EXPRESS_START * express, RACE_START, race))
          clocks[i] = Math.min(1, clocks[i]! + (time / CROSS_SECONDS) * (i === scene ? rate : 1))
        }
        // The words have come when the turn is over.
        if (clocks[i]! >= NAMED && away < 0.05) read[i] = read[i]! + time
      })
      if (scene === LAST && clocks[LAST]! >= 0.9) {
        if (coda < 1 && !jump) busy = true
        coda = jump ? 1 : Math.min(1, coda + (time / CODA_SECONDS) * Math.min(rate, 1.5))
      } else if (coda > 0) {
        coda = jump ? 0 : Math.max(0, coda - time / 0.6)
        busy = true
      }
      // Until a name has been read there is something to wait for.
      if (wanted !== scene || Math.abs(speed) > 0.02) busy = true
      return { scene, left, position, clocks, coda, inside: clamp(0, (place - starts[scene]!) / lengths[scene]!, 1), busy }
    },
  }
}
