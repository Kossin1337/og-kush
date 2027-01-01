import {
  type BufferGeometry, BufferAttribute, CatmullRomCurve3, Color, Euler, Float32BufferAttribute, LatheGeometry, Matrix4, Quaternion,
  SphereGeometry, TubeGeometry, Vector2, Vector3,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export type Triple = [number, number, number]
/** One colour, or a colour for every point, before the part is moved to its place. */
export type Paint = string | ((point: Vector3, normal: Vector3) => Color)
export interface Place {
  at?: Triple
  turn?: Triple
  /** Turns the part so that what pointed up points here. */
  along?: Triple
  scale?: number | Triple
}

const UP = new Vector3(0, 1, 0)
const ONE = new Vector3(1, 1, 1)
const colours = new Map<string, Color>()
/** Shared, so never change what comes back. */
export function tint(name: string): Color {
  let colour = colours.get(name)
  if (!colour) colours.set(name, (colour = new Color(name)))
  return colour
}
export const mix = (from: string, to: string, part: number): Color => tint(from).clone().lerp(tint(to), Math.min(1, Math.max(0, part)))
export const smooth = (from: number, to: number, value: number): number => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)))
  return t * t * (3 - 2 * t)
}
/** Gentle bumps without a pattern, about -1 to 1. */
export const bumps = (p: Vector3, often: number): number =>
  (Math.sin(p.x * often + 1.3) * Math.sin(p.y * often * 1.13 + 2.1) +
    Math.sin(p.y * often * 0.87 + p.z * often * 1.31) * Math.cos(p.x * often * 0.71 + 0.4) +
    Math.sin(p.z * often * 1.07 + p.x * often * 0.53 + 4)) /
  2.2

/** Moves every point, then works out the light again. */
export function press<T extends BufferGeometry>(geometry: T, move: (point: Vector3) => void): T {
  const position = geometry.getAttribute('position') as BufferAttribute
  const point = new Vector3()
  for (let i = 0; i < position.count; i++) {
    move(point.fromBufferAttribute(position, i))
    position.setXYZ(i, point.x, point.y, point.z)
  }
  geometry.computeVertexNormals()
  return geometry
}

/** Collects painted parts and returns them as one body, so that a smell costs a single draw. */
export class Kit {
  private readonly parts: BufferGeometry[] = []

  add(geometry: BufferGeometry, paint: Paint, { at = [0, 0, 0], turn, along, scale = 1 }: Place = {}): this {
    const part = geometry.index ? geometry.toNonIndexed() : geometry
    if (part !== geometry) geometry.dispose()
    for (const name of Object.keys(part.attributes)) if (name !== 'position' && name !== 'normal') part.deleteAttribute(name)
    const { position, normal } = part.attributes as Record<string, BufferAttribute>
    const colour = new Float32Array(position!.count * 3)
    const [p, n] = [new Vector3(), new Vector3()]
    for (let i = 0; i < position!.count; i++) {
      const own = typeof paint === 'string' ? tint(paint) : paint(p.fromBufferAttribute(position!, i), n.fromBufferAttribute(normal!, i))
      own.toArray(colour, i * 3)
    }
    part.setAttribute('color', new Float32BufferAttribute(colour, 3))
    const quaternion = new Quaternion()
    if (along) quaternion.setFromUnitVectors(UP, new Vector3(...along).normalize())
    else if (turn) quaternion.setFromEuler(new Euler(...turn, 'YXZ'))
    const size = typeof scale === 'number' ? ONE.clone().multiplyScalar(scale) : new Vector3(...scale)
    part.applyMatrix4(new Matrix4().compose(new Vector3(...at), quaternion, size))
    this.parts.push(part)
    return this
  }

  /** In the middle, and just inside a ball of radius 1. */
  done(): BufferGeometry {
    const body = mergeGeometries(this.parts)
    this.parts.forEach((part) => part.dispose())
    body.computeBoundingBox()
    const middle = body.boundingBox!.getCenter(new Vector3())
    body.translate(-middle.x, -middle.y, -middle.z)
    const position = body.getAttribute('position')
    const point = new Vector3()
    let far = 0
    for (let i = 0; i < position.count; i++) far = Math.max(far, point.fromBufferAttribute(position, i).lengthSq())
    const scale = 1 / Math.sqrt(far)
    body.scale(scale, scale, scale)
    return body
  }
}

export const ball = (around = 28, down = 18): SphereGeometry => new SphereGeometry(1, around, down)

/** A body of rotation from its outline, bottom to top: [radius, height]. */
export const spun = (outline: [number, number][], around = 28): LatheGeometry => {
  const curve = new CatmullRomCurve3(outline.map(([r, y]) => new Vector3(r, y, 0)))
  return new LatheGeometry(curve.getPoints(outline.length * 5).map(({ x, y }) => new Vector2(Math.max(0, x), y)), around)
}

/** A round rod through the points. `thick` gives its radius along the way. */
export function rod(points: Triple[], thick: number | ((t: number) => number), along = 24, around = 8): BufferGeometry {
  const curve = new CatmullRomCurve3(points.map((point) => new Vector3(...point)))
  const tube = new TubeGeometry(curve, along, 1, around)
  const radius = typeof thick === 'number' ? () => thick : thick
  const position = tube.getAttribute('position') as BufferAttribute
  const point = new Vector3()
  for (let i = 0; i <= along; i++) {
    const t = i / along
    const centre = curve.getPointAt(t)
    for (let j = 0; j <= around; j++) {
      const at = i * (around + 1) + j
      point.fromBufferAttribute(position, at).sub(centre).multiplyScalar(radius(t)).add(centre)
      position.setXYZ(at, point.x, point.y, point.z)
    }
  }
  tube.computeVertexNormals()
  return tube
}

/** A leaf from its stalk at 0 up to its tip at 1. Thin but closed, so it has no wrong side. */
export const leaf = (width: number, { curl = 0.25, tip = 1.4, teeth = 0 } = {}): BufferGeometry =>
  press(new SphereGeometry(1, 18, 22), (p) => {
    const t = Math.min(1, Math.max(0, (p.y + 1) / 2))
    const edge = Math.hypot(p.x, p.z)
    const wide = edge > 0.001 ? Math.sin(Math.PI * t ** (1 / tip)) ** 0.8 / edge : 0
    const side = (p.x * wide) * width * (1 + teeth * Math.sin(t * 46))
    p.set(side, t, p.z * 0.05 - curl * t * t + Math.abs(side) * 0.35)
  })

/** Light along the middle and darker to the edge. */
export const leafPaint = (dark: string, light: string): Paint => (p) => mix(light, dark, smooth(0.005, 0.06, Math.abs(p.x)) * 0.8 + 0.2)

/** Directions spread evenly over a ball. */
export const spread = (count: number, each: (direction: Triple, index: number) => void): void => {
  for (let i = 0; i < count; i++) {
    const y = 1 - ((i + 0.5) / count) * 2
    const r = Math.sqrt(1 - y * y)
    const a = i * 2.399963
    each([Math.cos(a) * r, y, Math.sin(a) * r], i)
  }
}
