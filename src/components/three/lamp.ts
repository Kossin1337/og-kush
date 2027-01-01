/** The light in the visitor's hand. Values run from -1 to 1 across the window. */
export interface Lamp {
  aimX: number
  aimY: number
  x: number
  y: number
}

export const createLamp = (): Lamp => ({ aimX: 0, aimY: 0, x: 0, y: 0 })

export function aimLamp(lamp: Lamp, x: number, y: number): void {
  lamp.aimX = x
  lamp.aimY = y
}

/** Moves the light towards the pointer. Returns true while it is still on its way. */
export function stepLamp(lamp: Lamp, dt: number): boolean {
  const follow = 1 - Math.exp(-dt * 5)
  lamp.x += (lamp.aimX - lamp.x) * follow
  lamp.y += (lamp.aimY - lamp.y) * follow
  return Math.abs(lamp.aimX - lamp.x) + Math.abs(lamp.aimY - lamp.y) > 0.004
}
