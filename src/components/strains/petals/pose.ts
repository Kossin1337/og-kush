/**
 * Where a petal is and how it stands, in CSS pixels: y points up, z towards the visitor. Pure maths, no WebGL.
 * A petal belongs to a bloom first. From there it can travel into a bar, a wreath or another bloom.
 */
import { Euler, Quaternion, Vector3 } from 'three'
import { createRng } from '../../three/random'
import type { TerpeneCell } from '../../three/terpeneMapping'
import { ringSize } from '../../three/smells/opening'
import { ROOT, TILT } from './fit'

export interface Pose {
  position: Vector3
  turn: Quaternion
  scale: Vector3
}

export const createPose = (): Pose => ({
  position: new Vector3(),
  turn: new Quaternion(),
  scale: new Vector3(),
})

export interface Box {
  x: number
  y: number
  width: number
  height: number
}

/** A bloom on the page: its centre, the size of its gland and how far it is turned. */
export interface BloomView {
  x: number
  y: number
  /** Radius of the gland in pixels. */
  unit: number
  yaw: number
  pitch: number
}

const UP = new Vector3(0, 1, 0)
const FORWARD = new Vector3(0, 0, 1)

const euler = new Euler()
const turned = new Quaternion()
const direction = new Vector3()

export const bloomTurn = ({ yaw, pitch }: BloomView, out = turned) =>
  out.setFromEuler(euler.set(TILT + pitch, yaw, 0, 'XYZ'))

/** `open`: the rings make way for the smells inside. */
export function bloomPose(cell: TerpeneCell, view: BloomView, out: Pose, stretch = 1, open = false): Pose {
  const all = bloomTurn(view)
  direction.set(...cell.direction)
  const ring = cell.shape === 'ring'
  out.turn.setFromUnitVectors(ring ? FORWARD : UP, direction).premultiply(all)
  out.position
    .copy(direction)
    .multiplyScalar((ring ? 1 + cell.length * stretch : ROOT) * view.unit)
    .applyQuaternion(all)
  const size = ring && open ? Math.max(0.001, ringSize(out.position.z / out.position.length())) : 1
  out.position.x += view.x
  out.position.y += view.y
  const width = cell.width * view.unit * size
  out.scale.set(width, ring ? width : cell.length * stretch * view.unit, width)
  return out
}

/** The point just under the tip of a petal. */
export function tipOf(cell: TerpeneCell, view: BloomView, out = new Vector3()): Vector3 {
  const r = cell.shape === 'ring' ? 1 + cell.length : ROOT + cell.length * 0.82
  out
    .set(...cell.direction)
    .multiplyScalar(r * view.unit)
    .applyQuaternion(bloomTurn(view))
  out.x += view.x
  out.y += view.y
  return out
}

/** How many petals lie above each other in a bar. */
export const LINES = 3

const lean = new Quaternion()
const AXIS_Z = new Vector3(0, 0, 1)
const AXIS_X = new Vector3(1, 0, 0)

/**
 * Petal `index` of `count` in a bar. They overlap like scales, pointing to where the bar ends.
 * `box` is the bar itself, so its length stays exactly the measured share.
 */
export function barPose(index: number, count: number, box: Box, out: Pose, lines = LINES): Pose {
  const rows = Math.min(lines, count)
  const row = index % rows
  const line = box.height / rows
  // Every row runs the full length, also when the petals do not divide evenly.
  const pitch = box.width / (Math.floor((count - 1 - row) / rows) + 1)
  const column = Math.floor(index / rows)
  const tip = (column + 1) * pitch
  // The first ones are shorter, so that no bar starts before its place.
  const length = Math.min(Math.max(pitch * 2.1, line * 1.15), tip)
  out.position.set(box.x + tip - length, box.y - (row + 0.5) * line, 2 + row * 0.5 - column * 0.02)
  out.turn.setFromAxisAngle(AXIS_Z, -Math.PI / 2).multiply(lean.setFromAxisAngle(AXIS_X, 0.24))
  const width = line * 0.64
  out.scale.set(width, length, width * 0.7)
  return out
}

/** Ring `index` of `count` in a wreath that fills `box`: a big ring made of the small ones. */
export function wreathPose(index: number, count: number, box: Box, out: Pose): Pose {
  const angle = (index / count) * Math.PI * 2 - Math.PI / 2
  const outer = Math.min(box.width, box.height) / 2
  const strands = count > 30 ? 2 : 1
  const radius = outer * (strands === 1 ? 0.8 : index % 2 ? 0.88 : 0.7)
  const size = Math.min(outer * 0.15, ((Math.PI * 2 * radius) / count) * strands * 0.62)
  out.position.set(
    box.x + box.width / 2 + Math.cos(angle) * radius,
    box.y - box.height / 2 - Math.sin(angle) * radius,
    index % 2 ? 4 : 0,
  )
  out.turn.setFromEuler(euler.set(index % 2 ? 0.5 : -0.5, index % 2 ? -0.35 : 0.35, 0))
  out.scale.setScalar(size)
  return out
}

export interface Flight {
  /** -1 to 1 each. */
  side: number
  lift: number
  spin: Quaternion
}

/** A way of falling for every petal, the same on every visit. */
export function flights(count: number): Flight[] {
  const rng = createRng(7)
  return Array.from({ length: count }, () => {
    const axis = new Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize()
    return {
      side: rng() * 2 - 1,
      lift: rng(),
      spin: new Quaternion().setFromAxisAngle(axis, 1.4 + rng() * 1.6),
    }
  })
}

const NONE = new Quaternion()
const tumble = new Quaternion()

/** Somewhere between two poses. Halfway, the petal swings out and turns over. `drift` is how far it may swing, in pixels. */
export function between(from: Pose, to: Pose, t: number, flight: Flight, drift: number, out: Pose): Pose {
  const arc = Math.sin(Math.PI * t)
  out.position.lerpVectors(from.position, to.position, t)
  out.position.x += flight.side * arc * drift
  out.position.y += flight.lift * arc * drift * 0.6
  out.position.z += (0.4 + flight.lift) * arc * drift
  out.turn.slerpQuaternions(from.turn, to.turn, t).multiply(tumble.slerpQuaternions(NONE, flight.spin, arc))
  out.scale.lerpVectors(from.scale, to.scale, t)
  return out
}

export const smooth = (t: number): number => {
  const x = Math.min(1, Math.max(0, t))
  return x * x * (3 - 2 * x)
}
