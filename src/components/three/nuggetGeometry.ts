import { BufferAttribute, BufferGeometry, CatmullRomCurve3, TubeGeometry, Vector3 } from 'three'
import type { NuggetConfig } from './nuggetConfig'
import { calyxNormal, calyxPoint, leafPoint } from './nuggetLayout'
import { between, createRng, spread } from './random'

function assemble(positions: number[], normals: number[] | null, uvs: number[] | null, index: number[]): BufferGeometry {
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  if (uvs) g.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2))
  g.setIndex(index)
  if (normals) g.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3))
  else g.computeVertexNormals()
  return g
}

export function createCalyxGeometry(plumpness: number, around = 10, along = 7): BufferGeometry {
  const pos: number[] = []
  const nor: number[] = []
  const uv: number[] = []
  const index: number[] = []
  const p = new Vector3()
  // The lowest part is always buried, so it is not built.
  for (let j = 0; j <= along; j++) {
    const v = 0.14 + 0.86 * Math.pow(j / along, 0.9)
    for (let i = 0; i <= around; i++) {
      const u = i / around
      calyxPoint(u, v, plumpness, p)
      pos.push(p.x, p.y, p.z)
      calyxNormal(u, v, plumpness, p)
      nor.push(p.x, p.y, p.z)
      uv.push(u, v)
    }
  }
  const row = around + 1
  for (let j = 0; j < along; j++)
    for (let i = 0; i < around; i++) {
      const a = j * row + i
      index.push(a, a + row, a + 1)
      if (j < along - 1) index.push(a + 1, a + row, a + row + 1)
    }
  return assemble(pos, nor, uv, index)
}

export function createLeafGeometry(cfg: NuggetConfig['leaves'], teeth = 9): BufferGeometry {
  const pos: number[] = []
  const uv: number[] = []
  const index: number[] = []
  const p = new Vector3()
  const rows = teeth * 2
  for (let j = 0; j <= rows; j++) {
    const t = j / rows
    // Odd rows are tooth tips: wider and pushed forward, like a saw blade.
    const tooth = j % 2 === 1 && j < rows
    for (const s of [-1, 0, 1]) {
      const reach = s * (tooth ? 1.22 : 0.86)
      leafPoint(t, reach, cfg.width, cfg.curl, p)
      pos.push(p.x, p.y + (tooth && s !== 0 ? 0.035 : 0), p.z)
      uv.push((s + 1) / 2, t)
    }
  }
  for (let j = 0; j < rows; j++) {
    const a = j * 3
    index.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4)
  }
  return assemble(pos, null, uv, index)
}

/** Dried stigma: leaves the calyx straight, then hooks and curls. Unit length. */
export function createPistilGeometry(variant: number, radius: number, meanLength: number): BufferGeometry {
  const rng = createRng(9001 + variant * 77)
  const points: Vector3[] = []
  const p = new Vector3()
  const dir = new Vector3(0, 1, 0)
  const curlAxis = new Vector3(1, spread(rng) * 0.5, spread(rng) * 0.6).normalize()
  const curl = between(rng, 0.22, 0.5)
  const steps = 9
  for (let i = 0; i <= steps; i++) {
    points.push(p.clone())
    p.addScaledVector(dir, 1 / steps)
    dir.applyAxisAngle(curlAxis, curl * (0.35 + i / steps) + spread(rng) * 0.18)
    curlAxis.applyAxisAngle(dir, 0.22)
  }
  const g = new TubeGeometry(new CatmullRomCurve3(points), 12, 1, 4, false)
  // Taper by hand: thick at the base, thread-thin at the end.
  const pos = g.getAttribute('position')
  const nor = g.getAttribute('normal')
  const uvs = g.getAttribute('uv')
  const r0 = radius / meanLength
  for (let i = 0; i < pos.count; i++) {
    const r = r0 * (1.15 - 0.85 * uvs.getX(i))
    pos.setXYZ(i, pos.getX(i) + nor.getX(i) * (r - 1), pos.getY(i) + nor.getY(i) * (r - 1), pos.getZ(i) + nor.getZ(i) * (r - 1))
  }
  return g
}

/**
 * Stalk and bulbous head in one mesh so all trichomes are one draw call.
 * uv.y is 1 on the head. Head vertices are in head-radius units, see the trichome shader.
 */
export function createTrichomeGeometry(): BufferGeometry {
  const pos: number[] = []
  const nor: number[] = []
  const uv: number[] = []
  const index: number[] = []
  const sides = 3
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2
      const r = j === 0 ? 0.5 : 0.28
      pos.push(Math.cos(a) * r, j, Math.sin(a) * r)
      nor.push(Math.cos(a), 0, Math.sin(a))
      uv.push(j, 0)
    }
  for (let i = 0; i < sides; i++) {
    const n = (i + 1) % sides
    index.push(i, i + sides, n, n, i + sides, n + sides)
  }
  // Head: an icosahedron without its bottom cap, which faces the stalk and is never seen.
  const first = pos.length / 3
  const vertex = (x: number, y: number, z: number) => {
    pos.push(x, y, z)
    nor.push(x, y, z)
    uv.push(0, 1)
  }
  vertex(0, 1, 0)
  for (let i = 0; i < 10; i++) {
    const lower = i >= 5
    const a = ((i % 5) + (lower ? 0.5 : 0)) * ((Math.PI * 2) / 5)
    vertex(Math.cos(a) * 0.894, lower ? -0.447 : 0.447, Math.sin(a) * 0.894)
  }
  for (let i = 0; i < 5; i++) {
    const n = (i + 1) % 5
    const [top, topNext, low, lowNext] = [first + 1 + i, first + 1 + n, first + 6 + i, first + 6 + n]
    index.push(first, topNext, top, top, topNext, low, topNext, lowNext, low)
  }
  return assemble(pos, nor, uv, index)
}

/** Cut stem stub at the bottom. */
export function createStemGeometry(cfg: NuggetConfig['shape']): BufferGeometry {
  const bottom = -cfg.height / 2 - cfg.stemLength
  const curve = new CatmullRomCurve3([
    new Vector3(0.05, bottom, 0.03),
    new Vector3(0, bottom + cfg.stemLength * 0.6, 0),
    new Vector3(-0.05, -cfg.height / 2 + 0.4, 0),
  ])
  const sides = 10
  const g = new TubeGeometry(curve, 10, cfg.stemRadius, sides, false)
  // Close the cut end: slide the second ring down to the first, then pull the first into the middle.
  const pos = g.getAttribute('position')
  const end = curve.getPointAt(0)
  for (let i = 0; i <= sides; i++) {
    pos.setXYZ(i + sides + 1, pos.getX(i), pos.getY(i), pos.getZ(i))
    pos.setXYZ(i, end.x, end.y, end.z)
  }
  g.computeVertexNormals()
  return g
}
