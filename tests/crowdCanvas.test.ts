import { afterEach, expect, it, vi } from 'vitest'
import { createCrowd } from '@/components/home/crowdCanvas'
import { humanTrials } from '@/components/home/trials'
import { papers } from '@/lib/data'

const trials = humanTrials(papers)
const WINDOW = { width: 390, height: 844 }

/** A canvas that is as strict about its numbers as a browser, and counts the marks of each frame. */
function strictCanvas() {
  let marks = 0
  const spots = { data: new Uint8ClampedArray(400 * 200 * 4).fill(255) }
  const pen = new Proxy({} as Record<string, unknown>, {
    get: (own, name) => {
      if (name === 'arc')
        return (x: number, y: number, radius: number) => {
          if (!(radius >= 0)) throw new RangeError(`The radius provided (${radius}) is negative.`)
          marks += 1
        }
      if (name === 'clearRect') return () => (marks = 0)
      if (name === 'measureText') return () => ({ width: 60, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 0 })
      if (name === 'getImageData') return () => spots
      return own[name as string] ?? (() => {})
    },
    set: (own, name, value) => {
      if (name === 'lineWidth' && !(value >= 0)) throw new RangeError(`A line of ${value}.`)
      own[name as string] = value
      return true
    },
  })
  const at = (top: number, height: number, width = WINDOW.width) => ({ left: 0, right: width, width, top, bottom: top + height, height })
  return { pen, at, marks: () => marks }
}

afterEach(() => vi.unstubAllGlobals())

it('draws every frame of the crowd, and ends with everyone in place without another scroll', () => {
  const { pen, at, marks } = strictCanvas()
  const sheet = () => ({ width: 0, height: 0, getContext: () => pen })
  vi.stubGlobal('document', { createElement: sheet })
  vi.stubGlobal('window', { devicePixelRatio: 2 })
  vi.stubGlobal('getComputedStyle', () => ({ fontSize: '120px', fontFamily: 'serif' }))
  let scroll = 0
  const box = (top: number, height: number, width?: number, extra = {}) => ({
    style: { setProperty: () => {} },
    toggleAttribute: () => {},
    textContent: '1,234',
    clientWidth: width ?? WINDOW.width,
    clientHeight: height,
    getBoundingClientRect: () => at(top - scroll, height, width),
    ...extra,
  })
  const length = 6000
  const track = box(0, length, undefined, { firstElementChild: box(0, WINDOW.height) })
  const canvas = { ...sheet(), clientWidth: WINDOW.width, clientHeight: WINDOW.height, getBoundingClientRect: () => at(0, WINDOW.height) }
  const steps = trials.slice(0, 4).map((_, index) => {
    const step: Record<string, unknown> = box(100, 400, undefined, { dataset: { trial: String(index) } })
    step.parentElement = { children: [step] }
    return step
  })
  const crowd = createCrowd(canvas as never, trials, {
    number: box(100, 200) as never,
    track: track as never,
    scenes: [track, ...steps] as never,
    steps: steps as never,
    all: trials.map((_, index) => box(length + index * 24, 60, 60)) as never,
  })
  crowd.resize()

  let now = 1000
  const settle = () => {
    let frames = 0
    while (crowd.frame((now += 16)) && frames++ < 1000);
    expect(frames).toBeLessThan(1000)
  }
  for (scroll = 0; scroll < length + 400; scroll += 450) for (let i = 0; i < 12; i++) crowd.frame((now += 16))
  settle()
  // Straight to the overview, and then no more scrolling.
  scroll = 0
  settle()
  scroll = length - 200
  settle()
  const shown = trials.filter((_, index) => index * 24 + 200 < WINDOW.height + 10)
  expect(shown.length).toBeGreaterThan(10)
  expect(marks()).toBeGreaterThanOrEqual(shown.reduce((sum, { people, result }) => sum + (result === 'safety' ? 0 : people), 0))
})
