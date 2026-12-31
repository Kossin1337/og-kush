import { describe, expect, it } from 'vitest'
import { createSpin, dragSpin, stepSpin } from './spin'

const options = { autoSpin: 0, inertia: 0.5, maxTilt: 0.6 }

describe('spin', () => {
  it('turns by itself only when auto-spin is on', () => {
    const s = createSpin()
    expect(stepSpin(s, 0.016, options)).toBe(false)
    expect(s.yaw).toBe(0)
    for (let i = 0; i < 100; i++) stepSpin(s, 0.016, { ...options, autoSpin: 0.3 })
    expect(s.yaw).toBeGreaterThan(0)
  })

  it('keeps turning after a flick, then comes to rest', () => {
    const s = createSpin()
    s.dragging = true
    dragSpin(s, 0.2, 0, 0.016, options.maxTilt)
    s.dragging = false
    const released = s.yaw
    expect(stepSpin(s, 0.016, options)).toBe(true)
    expect(s.yaw).toBeGreaterThan(released)
    let steps = 0
    while (stepSpin(s, 0.016, options) && steps < 2000) steps++
    expect(steps).toBeLessThan(2000)
    expect(s.yawSpeed).toBe(0)
  })

  it('limits the tilt', () => {
    const s = createSpin()
    dragSpin(s, 0, 5, 0.016, options.maxTilt)
    expect(s.pitch).toBe(0.6)
  })
})
