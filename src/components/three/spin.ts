/** Rotation with drag, inertia and auto-spin. Pure state machine, shared by the 3D components. */
export interface SpinState {
  yaw: number
  pitch: number
  yawSpeed: number
  pitchSpeed: number
  dragging: boolean
}

export interface SpinOptions {
  /** Radians per second; 0 for reduced motion or when paused. */
  autoSpin: number
  /** Seconds until a flick has lost about 63 % of its speed. */
  inertia: number
  maxTilt: number
}

const MAX_SPEED = 9
const STILL = 0.002

export const createSpin = (yaw = 0, pitch = 0): SpinState => ({ yaw, pitch, yawSpeed: 0, pitchSpeed: 0, dragging: false })

const clamp = (x: number, limit: number): number => Math.max(-limit, Math.min(limit, x))

/** Applies a pointer move of dYaw/dPitch radians that took dt seconds. */
export function dragSpin(s: SpinState, dYaw: number, dPitch: number, dt: number, maxTilt: number): void {
  s.yaw += dYaw
  s.pitch = clamp(s.pitch + dPitch, maxTilt)
  const t = Math.max(dt, 1 / 240)
  s.yawSpeed = clamp(s.yawSpeed * 0.5 + (dYaw / t) * 0.5, MAX_SPEED)
  s.pitchSpeed = clamp(s.pitchSpeed * 0.5 + (dPitch / t) * 0.5, MAX_SPEED)
}

/** Sets it turning at `speed` radians per second. It slows down to its usual spin by itself. */
export function startSpin(s: SpinState, speed: number): void {
  s.yawSpeed = speed
}

/** Stops it where it is, without coasting to a rest. */
export function stopSpin(s: SpinState): void {
  s.yawSpeed = 0
  s.pitchSpeed = 0
  s.pitch = 0
}

/** Advances time. Returns true while the object is still moving. */
export function stepSpin(s: SpinState, dt: number, o: SpinOptions): boolean {
  if (s.dragging) {
    // Holding still before letting go must not fling the object.
    const hold = Math.exp(-dt * 18)
    s.yawSpeed *= hold
    s.pitchSpeed *= hold
    return true
  }
  const keep = Math.exp(-dt / Math.max(0.01, o.inertia))
  s.yawSpeed = o.autoSpin + (s.yawSpeed - o.autoSpin) * keep
  s.pitchSpeed *= keep
  s.yaw += s.yawSpeed * dt
  s.pitch = clamp(s.pitch + s.pitchSpeed * dt, o.maxTilt)
  // The bud slowly stands up again after being tilted.
  s.pitch *= Math.exp(-dt * 0.5)
  if (o.autoSpin === 0 && Math.abs(s.yawSpeed) < STILL && Math.abs(s.pitchSpeed) < STILL && Math.abs(s.pitch) < STILL) {
    s.yawSpeed = 0
    s.pitchSpeed = 0
    return false
  }
  return true
}
